

























const STOPWORDS = new Set([
"the", "a", "an", "and", "or", "but", "if", "then", "of", "to", "in", "on", "for", "with", "as", "by",
"is", "are", "was", "were", "be", "been", "being", "it", "this", "that", "these", "those", "i", "you",
"we", "they", "he", "she", "my", "our", "your", "their", "at", "from", "so", "do", "does", "did", "not",
"no", "yes", "can", "could", "should", "would", "will", "just", "also", "very", "really", "like",
"into", "about", "over", "than", "there", "here", "what", "which", "who", "when", "why", "how"]
);

function tokenize(text) {
  return text.
  toLowerCase().
  replace(/[^a-z0-9\s+#.-]/g, " ").
  split(/\s+/).
  filter((w) => w && !STOPWORDS.has(w));
}

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Score an answer against a question's keywords + length heuristic.
 * Pure frontend — no AI, but good enough for self-practice.
 */
export function scoreAnswer(
question,
rawAnswer)
{
  const answer = rawAnswer.trim();
  const words = countWords(answer);

  if (words < 3) {
    return {
      score: 0,
      matchedKeywords: [],
      missedKeywords: question.keywords,
      feedback:
      "No real answer was captured. Try speaking for at least 20–30 seconds, covering what it is, why it matters, and an example."
    };
  }

  const tokens = new Set(tokenize(answer));
  const lowerAnswer = answer.toLowerCase();

  const matched = [];
  const missed = [];
  for (const kw of question.keywords) {
    // Multi-word keywords: substring match. Single-word: token match.
    const hit = kw.includes(" ") ? lowerAnswer.includes(kw) : tokens.has(kw);
    if (hit) matched.push(kw);else
    missed.push(kw);
  }

  const keywordRatio = matched.length / Math.max(question.keywords.length, 1);
  // Length bonus capped — encourage 40–120 word answers.
  const lengthScore = Math.min(words, 120) / 120;
  const raw = keywordRatio * 0.75 + lengthScore * 0.25;
  const score = Math.round(Math.max(0, Math.min(1, raw)) * 100);

  let feedback;
  if (score >= 80) {
    feedback = `Strong, well-structured answer. You hit ${matched.length}/${question.keywords.length} key concepts.`;
  } else if (score >= 55) {
    feedback = `Solid answer, but you missed a few important points: ${missed.slice(0, 3).join(", ")}.`;
  } else if (score >= 30) {
    feedback = `Partial answer. Try to explicitly address: ${missed.slice(0, 4).join(", ")}.`;
  } else {
    feedback = `Light on substance. Re-attempt and cover: ${missed.slice(0, 4).join(", ")}.`;
  }

  return { score, matchedKeywords: matched, missedKeywords: missed, feedback };
}

/**
 * Adaptive difficulty selector.
 * Picks the next question by adjusting target difficulty from the previous score.
 */
export function pickNextQuestion(
topic,
asked,
lastScore)
{
  const remaining = topic.questions.filter((q) => !asked.has(q.id));
  if (remaining.length === 0) return null;

  // First question: start at Easy.
  let target = "Easy";
  if (lastScore !== null) {
    if (lastScore >= 75) target = "Hard";else
    if (lastScore >= 45) target = "Medium";else
    target = "Easy";
  }

  const order =
  target === "Hard" ?
  ["Hard", "Medium", "Easy"] :
  target === "Medium" ?
  ["Medium", "Easy", "Hard"] :
  ["Easy", "Medium", "Hard"];

  for (const d of order) {
    const candidates = remaining.filter((q) => q.difficulty === d);
    if (candidates.length > 0) {
      return candidates[Math.floor(Math.random() * candidates.length)];
    }
  }
  return remaining[0];
}

/**
 * Decide whether to keep going.
 * Rules: ask at least 5, at most 10. Stop early after 7 if last 3 answers averaged ≥ 80.
 */
export function shouldContinue(answers) {
  if (answers.length >= 10) return false;
  if (answers.length < 5) return true;
  if (answers.length >= 7) {
    const last3 = answers.slice(-3);
    const avg = last3.reduce((s, a) => s + a.score, 0) / last3.length;
    if (avg >= 80) return false;
  }
  return true;
}

export function summarize(answers) {
  if (answers.length === 0) return { overallScore: 0, summary: "No answers recorded." };
  const overallScore = Math.round(
    answers.reduce((s, a) => s + a.score, 0) / answers.length
  );
  const strongest = [...answers].sort((a, b) => b.score - a.score)[0];
  const weakest = [...answers].sort((a, b) => a.score - b.score)[0];

  let band;
  if (overallScore >= 80) band = "Excellent — you'd do well in a real interview on this topic.";else
  if (overallScore >= 60) band = "Good baseline. A bit more depth on weaker areas and you're ready.";else
  if (overallScore >= 40) band = "Decent start. Review the missed concepts and try again.";else
  band = "Plenty of room to grow. Re-watch fundamentals and retake the interview.";

  const summary = `${band} Strongest answer: "${strongest.question.slice(0, 80)}…". Needs the most work: "${weakest.question.slice(0, 80)}…".`;
  return { overallScore, summary };
}

// ---------- localStorage history ----------

const HISTORY_KEY = "mockinterview.history.v1";

export function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session) {
  const history = loadHistory();
  history.unshift(session);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 25)));
}