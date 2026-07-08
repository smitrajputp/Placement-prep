import { FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';

const Code_quiz = () => {
  const [verdicts, setVerdicts] = useState({});
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState({});
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('description'); 
  const { quizId } = useParams();

  const problem = problems[currentProblem];
  const verdict = verdicts[currentProblem];

  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/problem/${quizId}`)
      .then((res) => setProblems(res.data.problems))
      .catch(console.error);
  }, []);

  const generateTemplate = (p) => {
    if (!p) return '';
    const params = p.parameters.map((x) => `${x.type} ${x.name}`).join(', ');
    return `public ${p.returnType} ${p.functionName}(${params}) {\n\n  // Your code here\n\n}`;
  };

  useEffect(() => {
    if (!problem) return;
    setCode(codes[currentProblem] ?? generateTemplate(problem));
  }, [currentProblem, problem]);

  const handleRun = async () => {
    try {
      setLoading(true);
      const res = await axios.post('http://localhost:5000/run', { code, problem });
      setVerdicts((prev) => ({ ...prev, [currentProblem]: res.data }));
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => setCurrentProblem((p) => Math.min(p + 1, problems.length - 1));
  const handlePrev = () => setCurrentProblem((p) => Math.max(p - 1, 0));

  const buildSubmitPayload = (totalMarks) => ({
    quizId,
    totalQuestions: problems.length,
    attemptedCount: problems.filter((_, i) => verdicts[i]?.passed > 0).length,
    totalMarks,
    answers: problems.map((prob, i) => {
      const v = verdicts[i];
      return {
        problemTitle: prob.title,
        passed: v?.passed || 0,
        total: v?.total || prob.testCases?.length || 0,
        marksEarned: v ? (v.passed / v.total) * prob.marks : 0,
      };
    }),
  });

const handleSubmit = async () => {
  let totalMarks = 0;

  problems.forEach((prob, i) => {
    const v = verdicts[i];
    if (!v) return;
    totalMarks += ((v.passed || 0) / (v.total || 1)) * prob.marks;
  });

  try {
    const token = localStorage.getItem("token");

    await axios.post(
      "http://localhost:5000/code/submit",
      buildSubmitPayload(totalMarks),
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    // redirect after success
    window.location.href = "/test";

  } catch (err) {
    console.error(err);
  }
};

  if (!problem) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f2f7fb]">
        <p className="text-gray-500 text-lg animate-pulse">Loading problem…</p>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-[#f2f7fb] flex flex-col">

      
      <div className="lg:hidden flex border-b border-gray-200 bg-white sticky top-0 z-20">
        {['description', 'editor'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 text-sm font-semibold capitalize transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab === 'description' ? '📄 Problem' : '💻 Editor'}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-4 p-3 sm:p-5 overflow-y-auto">

       
        <div className={`
          bg-white rounded-xl shadow-md overflow-y-auto flex-shrink-0
          w-full lg:w-[42%] xl:w-[38%]
          ${activeTab === 'description' ? 'block' : 'hidden lg:block'}
        `}>
          {/* Title */}
          <div className="p-5 sm:p-7 border-b border-gray-100">
            <h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 leading-snug">
              {currentProblem + 1}. {problem.title}
            </h2>
          </div>

         
          <div className="flex items-center justify-between px-5 sm:px-8 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <FileText size={15} />
              <span>Description</span>
            </div>
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              problem.difficulty === 'Easy'
                ? 'text-green-600 border-green-300 bg-green-50'
                : problem.difficulty === 'Medium'
                ? 'text-yellow-600 border-yellow-300 bg-yellow-50'
                : 'text-red-600 border-red-300 bg-red-50'
            }`}>
              {problem.difficulty}
            </span>
          </div>

          {/* Body */}
          <div className="p-5 sm:p-8 text-sm sm:text-base text-gray-700 leading-relaxed">
            <p>{problem.description}</p>

            {problem.examples?.map((ex, i) => (
              <div key={i} className="mt-6 bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Example {i + 1}</p>
                <p><span className="font-semibold">Input:</span> <code className="ml-2 text-blue-700">{ex.input}</code></p>
                <p className="mt-1"><span className="font-semibold">Output:</span> <code className="ml-2 text-green-700">{ex.output}</code></p>
              </div>
            ))}
          </div>
        </div>

     
        <div className={`
          flex flex-col flex-1 min-w-0 gap-4
          ${activeTab === 'editor' ? 'flex' : 'hidden lg:flex'}
        `}>

          {/* Code Editor */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col">
            {/* Editor header */}
            <div className="flex items-center justify-between px-4 h-11 bg-gray-100 border-b border-gray-200">
              <span className="text-sm font-medium text-gray-700">
                <span className="text-green-500 font-bold mr-1">&lt;/&gt;</span> Code
              </span>
              <button
                onClick={handleRun}
                disabled={loading}
                className="h-8 px-5 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {loading ? 'Running…' : 'RUN'}
              </button>
            </div>

            <Editor
              height="38vh"
              theme="vs-dark"
              defaultLanguage="java"
              value={code}
              onChange={(val) => {
                const v = val || '';
                setCode(v);
                setCodes((prev) => ({ ...prev, [currentProblem]: v }));
              }}
            />
          </div>

          {/* Test Output */}
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-5 overflow-y-auto flex-1 min-h-[180px]">
            {!verdict ? (
              <p className="text-gray-400 text-sm text-center mt-6">Run your code to see results here.</p>
            ) : (
              <>
                {/* Status */}
                <p className={`text-xl font-bold mb-3 ${
                  verdict.status === 'Accepted' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {verdict.status === 'Accepted' && '✅ '}
                  {verdict.status}
                </p>

                <p className="text-sm text-gray-600 mb-4">
                  <strong>Passed:</strong> {verdict.passed} / {verdict.total}
                </p>

                {/* Test cases */}
                {verdict.testCases && (
                  <div className="flex flex-col gap-3 max-h-52 overflow-y-auto">
                    {verdict.testCases.map((tc, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg border text-sm ${
                          tc.passed ? 'border-green-400 bg-green-50' : 'border-red-400 bg-red-50'
                        }`}
                      >
                        <p className="font-semibold mb-1">Test Case {i + 1}</p>
                        <p><strong>Input:</strong> {tc.input}</p>
                        <p><strong>Expected:</strong> {tc.expected}</p>
                        <p><strong>Your Output:</strong> {tc.output}</p>
                        <p className={`mt-1 font-semibold ${tc.passed ? 'text-green-600' : 'text-red-600'}`}>
                          {tc.passed ? '✔ Passed' : '✘ Failed'}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

              
                {(verdict.status === 'Compilation Error' || verdict.status === 'Runtime Error') && (
                  <pre className={`mt-3 p-3 rounded-md text-xs overflow-auto ${
                    verdict.status === 'Compilation Error'
                      ? 'bg-black text-red-400'
                      : 'bg-black text-yellow-400'
                  }`}>
                    {verdict.message}
                  </pre>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      
      <div className="bg-white border-t border-gray-200 px-4 sm:px-8 py-3 flex items-center justify-between gap-3 sticky bottom-0 z-10">
        <div className="flex gap-1">
          <button
            onClick={handlePrev}
            disabled={currentProblem === 0}
            className="flex items-center gap-1 h-10 px-4 bg-blue-400 hover:bg-blue-500 disabled:opacity-40 text-white text-sm font-medium rounded-l-2xl transition-colors"
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <button
            onClick={handleNext}
            disabled={currentProblem === problems.length - 1}
            className="flex items-center gap-1 h-10 px-4 bg-blue-400 hover:bg-blue-500 disabled:opacity-40 text-white text-sm font-medium rounded-r-2xl transition-colors"
          >
            Next <ChevronRight size={16} />
          </button>
        </div>

        {/* Problem dots */}
        <div className="hidden sm:flex gap-1.5">
          {problems.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentProblem(i)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                i === currentProblem ? 'bg-blue-500' : verdicts[i] ? 'bg-green-400' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        <button
  onClick={handleSubmit}
  className="h-10 px-6 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-xl"
>
  Submit
</button>
      </div>
    </div>
  );
};

export default Code_quiz;