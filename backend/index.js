const express = require("express");
const test = require("./models/test");
const quiz = require("./models/quiz");
const code_data = require("./models/code.js");
const { LambdaClient } = require("@aws-sdk/client-lambda");
const codeSub = require("./models/code_sub.js");
const cors = require("cors");
const axios = require("axios");
const app = express();
const Submission = require("./models/submission.js");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret_in_production";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

app.use(express.json());
app.use(cors());

// ─── User Model ───────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true, minlength: 2 },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

// ─── JWT Protect Middleware ───────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Not authorized. No token." });
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ success: false, message: "User not found." });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Token invalid or expired." });
  }
};

// ─── Auth Routes ──────────────────────────────────────────────────────────────

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: "All fields are required." });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(409).json({ success: false, message: "Email already registered." });

    const user = await User.create({ name, email, password });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password are required." });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ success: false, message: "Invalid email or password." });

    const isMatch = await user.comparePassword(password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: "Invalid email or password." });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.json({
      success: true,
      message: "Logged in successfully.",
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, message: "Server error. Please try again." });
  }
});

app.get("/api/auth/me", protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildTestCase(problem, test) {
  let code = "";
  for (let param of problem.parameters) {
    const value = test.input[param.name];
    if (param.type === "int[]")  code += `int[] ${param.name} = new int[]{${value.join(",")}};\n`;
    if (param.type === "int")    code += `int ${param.name} = ${value};\n`;
    if (param.type === "String") code += `String ${param.name} = "${value}";\n`;
  }
  const args = problem.parameters.map((p) => p.name).join(",");
  if (problem.returnType === "int[]") {
    code += `\n${problem.returnType} result = sol.${problem.functionName}(${args});\nSystem.out.println(Arrays.toString(result));\n`;
  } else {
    code += `\n${problem.returnType} result = sol.${problem.functionName}(${args});\nSystem.out.println(result);\n`;
  }
  return code;
}

function generateJavaWrapper(userFunctionCode, testInput) {
  return `
import java.util.*;

class Solution {
    ${userFunctionCode}
}

public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
        ${testInput}
    }
}`;
}

// ─── General Routes ───────────────────────────────────────────────────────────

app.get("/note", async (req, res) => {
  let content = req.body;
  await test.create({
    test_name: content.test_name,
    defficuity: content.defficuity,
    due_date: content.due_date,
    status: content.status,
    avg_test: content.avg_test,
    exam_type: content.exam_type,
  });
  return res.status(202).json({ msg: "added" });
});

const lambdaClient = new LambdaClient({ region: "ap-south-1" });

app.post("/run", async (req, res) => {
  try {
    const { code, problem } = req.body;
    let passed = 0;
    let firstFailed = null;
    let results = [];

    for (let testCase of problem.testCases) {
      const testExecutionCode = buildTestCase(problem, testCase);
      const fullCode = generateJavaWrapper(code, testExecutionCode);

      const response = await axios.post(
        "http://localhost:9000/2015-03-31/functions/function/invocations",
        { language: "java", code: fullCode }
      );

      const output = response.data.body.trim();

      if (output.toLowerCase().includes("error"))
        return res.json({ status: "Compilation Error", message: output, testCases: results });
      if (output.includes("Exception"))
        return res.json({ status: "Runtime Error", message: output, testCases: results });

      const expected = testCase.expectedOutput.trim();
      const actual = output.trim();
      const isPassed = actual.replace(/\s/g, "") === expected.replace(/\s/g, "");

      if (isPassed) passed++;
      else if (!firstFailed) firstFailed = { input: testCase.input.s, expected, output: actual };

      results.push({ input: testCase.input.s, expected, output: actual, passed: isPassed });
    }

    const total = problem.testCases.length;
    if (passed === total)
      return res.json({ status: "Accepted", passed, total, runtime: "Fast", testCases: results });

    return res.json({ status: "Wrong Answer", passed, total, failedTestCase: firstFailed, testCases: results });
  } catch (error) {
    return res.json({ status: "Runtime Error", message: error.message });
  }
});

app.get("/note/data", async (req, res) => {
  try {
    const data = await test.find({});
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch test data", error: err.message });
  }
});

app.get("/note/quiz", async (req, res) => {
  await quiz.create({ quiz_id: req.body.quiz_id, questions: req.body.questions });
  return res.status(202).json({ msg: "added quiz" });
});

app.get("/api/problem/:quizId", async (req, res) => {
  try {
    const data = await code_data.findOne({ quiz_id: req.params.quizId });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/problem", async (req, res) => {
  try {
    const newProblem = await code_data.create({ quiz_id: req.body.quiz_id, problems: req.body.problems });
    res.status(201).json({ message: "Problem saved successfully", data: newProblem });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// All code problems — for title lookup on result page
app.get("/api/problems", async (req, res) => {
  try {
    const data = await code_data.find({});
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch problems", error: err.message });
  }
});

app.get("/note/quiz/data", async (req, res) => {
  try {
    const data = await quiz.find({}).populate("quiz_id");
    return res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch test data", error: err.message });
  }
});

// ─── Quiz Submit — saves userId ───────────────────────────────────────────────
app.post("/quiz/submit", protect, async (req, res) => {
  try {
    const quiz_c = await Submission.create({
      userId: req.user._id,
      quizId: req.body.quizId,
      totalQuestions: req.body.totalQuestions,
      attemptedCount: req.body.attemptedCount,
      answers: req.body.answers,
    });
    res.status(201).json({ message: "Quiz submitted successfully", data: quiz_c });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Code Submit — saves userId ───────────────────────────────────────────────
app.post("/code/submit", protect, async (req, res) => {
  try {
    const code_answer = await codeSub.create({
      ...req.body,
      userId: req.user._id,
    });
    res.status(201).json({ message: "Code submitted successfully", data: code_answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Quiz Result by quizId — only owner can view ─────────────────────────────
app.get("/note/submission/:quizId", protect, async (req, res) => {
  try {
    const data = await Submission.findOne({
      quizId: req.params.quizId,
      userId: req.user._id,
    });
    if (!data)
      return res.status(404).json({ message: "No submission found for this quiz." });
    return res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch quiz submission data", error: err.message });
  }
});

// ─── Code Result by quizId — only owner can view ─────────────────────────────
app.get("/note/code_sum/data/:quizId", protect, async (req, res) => {
  try {
    const data = await codeSub.findOne({
      quizId: req.params.quizId,
      userId: req.user._id,
    });
    if (!data)
      return res.status(404).json({ message: "No code submission found for this quiz." });
    return res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch code submission data", error: err.message });
  }
});

// ─── All Quiz Submissions — only this user's ──────────────────────────────────
app.get("/note/quiz/submission", protect, async (req, res) => {
  try {
    const data = await Submission.find({ userId: req.user._id });
    return res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch quiz submission list", error: err.message });
  }
});

// ─── All Code Submissions — only this user's ──────────────────────────────────
app.get("/note/code/submission", protect, async (req, res) => {
  try {
    const data = await codeSub.find({ userId: req.user._id });
    return res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch code submission list", error: err.message });
  }
});

// ─── AI Mock Interview — per user session ────────────────────────────────────
const interviewSessions = new Map();

app.post("/api/interview", protect, async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const { answer } = req.body;

    if (!interviewSessions.has(userId)) {
      interviewSessions.set(userId, []);
    }
    const history = interviewSessions.get(userId);

    if (answer) {
      history.push({ role: "user", content: answer });
    }

    const ollamaRes = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3",
      prompt: `
You are a strict technical interviewer.
Ask one question at a time.
Ask follow-up questions based on the user's answer.

Conversation:
${history.map((h) => h.content).join("\n")}
      `,
      stream: false,
    });

    const question = ollamaRes.data.response;
    history.push({ role: "assistant", content: question });

    const videoRes = await axios.post(
      "https://api.d-id.com/talks",
      {
        script: { type: "text", input: question },
        source_url: "https://i.imgur.com/your-avatar.jpg",
      },
      {
        headers: {
          Authorization: "cGFybWFyc21pdDU0NEBnbWFpbC5jb20:0Xf75SQnwjtwP_rxuwQo-",
          "Content-Type": "application/json",
        },
      }
    );

    res.json({ question, videoUrl: videoRes.data.result_url });
  } catch (err) {
    console.error("Interview error:", err.message);
    res.status(500).json({ message: "Interview session error.", error: err.message });
  }
});

app.post("/api/interview/reset", protect, (req, res) => {
  const userId = req.user._id.toString();
  interviewSessions.delete(userId);
  res.json({ success: true, message: "Interview session reset." });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(5000, () => {
  console.log("server is running on port 5000");
});