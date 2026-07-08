import React, { useState, useRef, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

/* ── Circular Progress SVG ─────────────────────────────────── */
function CircularProgress({ score, max = 10 }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / max) * circumference;
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" className="flex-shrink-0">
      <circle cx="50" cy="50" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
      <circle
        cx="50" cy="50" r={radius} fill="none"
        stroke="#6366f1" strokeWidth="8"
        strokeDasharray={`${progress} ${circumference}`}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        style={{ transition: 'stroke-dasharray 1s ease' }}
      />
      <text x="50" y="55" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1f2937">
        {score}/{max}
      </text>
    </svg>
  );
}

/* ── Stat Card ─────────────────────────────────────────────── */
const StatCard = ({ icon, label, value }) => (
  <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 sm:p-4 flex-1 min-w-0">
    <span className="text-2xl flex-shrink-0">{icon}</span>
    <div className="min-w-0">
      <div className="text-lg sm:text-xl font-bold text-gray-800">{value ?? '—'}</div>
      <div className="text-xs text-gray-500 leading-tight">{label}</div>
    </div>
  </div>
);

/* ── Main Component ────────────────────────────────────────── */
const Result_summary = () => {
  const { quizId } = useParams();
  const reportRef = useRef(null);

  const [answer, setAnswer] = useState([]);
  const [data, setData] = useState([]);
  const [activeTab, setActiveTab] = useState('report');
  const [sidebarOpen, setSidebarOpen] = useState(false);

useEffect(() => {
  const token = localStorage.getItem("token");

  axios.get(
    `http://localhost:5000/note/submission/${quizId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  .then((res) => setAnswer(res.data))
  .catch(console.error);

}, [quizId]);

  useEffect(() => {
    axios.get('http://localhost:5000/note/quiz/data')
      .then((res) => setData(res.data))
      .catch(console.error);
  }, []);

  const o_quiz = data.find((u) => u.quiz_id._id.toString() === quizId);

  const difficultyMarks = o_quiz?.questions?.reduce(
    (acc, q) => {
      if (q.difficulty === 'eazy') acc.easy += q.q_marks;
      else if (q.difficulty === 'medium') acc.medium += q.q_marks;
      else if (q.difficulty === 'hard') acc.hard += q.q_marks;
      return acc;
    },
    { easy: 0, medium: 0, hard: 0 }
  ) || { easy: 0, medium: 0, hard: 0 };

  const scoredDifficultyMarks = o_quiz?.questions?.reduce(
    (acc, q, i) => {
      const selected = answer?.answers?.[i]?.selectedOptions?.[0];
      if (selected === q.q_answer) {
        if (q.difficulty === 'eazy') acc.easy += q.q_marks;
        else if (q.difficulty === 'medium') acc.medium += q.q_marks;
        else if (q.difficulty === 'hard') acc.hard += q.q_marks;
      }
      return acc;
    },
    { easy: 0, medium: 0, hard: 0 }
  ) || { easy: 0, medium: 0, hard: 0 };

  const totalmark = o_quiz?.questions?.reduce((sum, q, i) => {
    const selected = answer?.answers?.[i]?.selectedOptions?.[0];
    return selected === q.q_answer ? sum + q.q_marks : sum;
  }, 0) ?? 0;

  const totalquestionmark = o_quiz?.questions?.reduce((sum, q) => sum + q.q_marks, 0) ?? 0;
  const score10 = totalquestionmark > 0 ? (totalmark / totalquestionmark) * 10 : 0;

  let performance = 'Needs Improvement';
  let performanceDesc = 'Some concepts need further practice. Review the basics to strengthen your understanding.';
  if (score10 >= 8) {
    performance = 'Excellent Performance';
    performanceDesc = 'You demonstrate a strong understanding of the concepts and solve problems with confidence.';
  } else if (score10 >= 5) {
    performance = 'Good Performance';
    performanceDesc = 'You show a good grasp of the fundamentals and can solve many problems correctly.';
  }

  const difficultyData = [
    { name: 'Easy', total: difficultyMarks.easy, scored: scoredDifficultyMarks.easy },
    { name: 'Medium', total: difficultyMarks.medium, scored: scoredDifficultyMarks.medium },
    { name: 'Hard', total: difficultyMarks.hard, scored: scoredDifficultyMarks.hard },
  ];

  const subSkillLegend = [
    { score: scoredDifficultyMarks.easy, label: 'Easy Questions', color: '#a78bfa' },
    { score: scoredDifficultyMarks.medium, label: 'Medium Questions', color: '#f87171' },
    { score: scoredDifficultyMarks.hard, label: 'Hard Questions', color: '#60a5fa' },
  ];

  const skillTags = ['Logic', 'Confidence', 'Persuasion', 'Behavioural Skills', 'IT Services', 'Advanced Skill'];

  const downloadReport = async () => {
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 10, imgWidth, imgHeight);
    pdf.save('Assessment_Report.pdf');
  };

  return (
    <div className="min-h-screen bg-[#f2f7fb] p-3 sm:p-5 lg:p-6 text-gray-800">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between mb-5 gap-3">
        <div className="flex items-center gap-3">
          {/* Mobile sidebar toggle */}
          <button
            className="lg:hidden p-2 rounded-lg bg-white shadow text-gray-600 hover:bg-gray-100 transition"
            onClick={() => setSidebarOpen((o) => !o)}
          >
            ☰
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Analytics</h1>
        </div>
        <Link
          to={`/Quiz_show/${quizId}`}
          className="bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          View Test
        </Link>
      </div>

     
      <div ref={reportRef} className="flex flex-col lg:flex-row gap-5">

      
        {/* Backdrop */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/40 z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside className={`
          fixed top-0 left-0 h-full w-64 bg-[#f2f7fb] z-40 p-4 overflow-y-auto
          transform transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:w-52 xl:w-56 lg:h-auto lg:flex-shrink-0 lg:p-0 lg:bg-transparent lg:z-auto
        `}>
          <button
            className="lg:hidden mb-4 text-gray-400 hover:text-gray-700"
            onClick={() => setSidebarOpen(false)}
          >✕ Close</button>

          {/* Test Details */}
          <div className="bg-white rounded-xl p-4 mb-4 shadow-sm">
            <h3 className="font-bold text-sm mb-3 text-gray-800">Test Details</h3>
            {[
              ['Questions:', answer?.totalQuestions],
              ['Duration:', '30 mins'],
              ['Taken On:', answer?.createdAt?.split('T')[0]],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-xs sm:text-sm mb-2">
                <span className="text-gray-500">{label}</span>
                <span className="font-semibold text-gray-800">{value ?? '—'}</span>
              </div>
            ))}
          </div>

          {/* Assessment Parameters */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h3 className="font-bold text-sm mb-3 text-gray-800">Assessment Parameters</h3>
            <div className="flex flex-wrap gap-1.5">
              {skillTags.map((tag) => (
                <span key={tag} className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Evaluation expected on: 06-03-2023</p>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">

          {/* Tabs + Stats */}
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-5">
                {[['report', 'Assessment Report']].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`text-sm font-semibold pb-1 border-b-2 transition-colors ${
                      activeTab === key
                        ? 'text-indigo-600 border-indigo-500'
                        : 'text-gray-400 border-transparent'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                onClick={downloadReport}
                className="text-indigo-500 hover:text-indigo-700 text-sm font-semibold transition-colors"
              >
                Download
              </button>
            </div>

            {/* Stat cards */}
            <div className="flex flex-col sm:flex-row gap-3">
              <StatCard icon="⏱" label="Total time taken" value="28:37" />
              <StatCard icon="💬" label="Questions attempted" value={answer?.attemptedCount} />
              <StatCard icon="📋" label="Not attempted" value={answer?.totalQuestions - answer?.attemptedCount} />
            </div>
          </div>

          {/* Performance + Skill Level */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-sm sm:text-base mb-4 text-gray-800">
                Your performance: <span className="text-indigo-600">{performance}</span>
              </h3>
              <div className="flex items-center gap-4">
                <CircularProgress score={score10.toFixed(2)} />
                <div>
                  <p className="text-xs text-gray-500 mb-1">Platform average</p>
                  <p className="font-bold text-lg text-gray-800">8.5 / 10</p>
                </div>
              </div>
            </div>

            <div className="flex-1 bg-white rounded-xl p-5 shadow-sm">
              <h3 className="font-bold text-sm sm:text-base mb-4 text-gray-800">Advanced Skill level</h3>
              <div className="flex items-start gap-3">
                <span className="text-3xl flex-shrink-0">💻</span>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{performanceDesc}</p>
              </div>
            </div>
          </div>

          {/* Sub Skill Evaluation */}
          <div className="bg-white rounded-xl p-4 sm:p-5 shadow-sm">
            <h3 className="font-bold text-sm sm:text-base mb-4 text-gray-800">Sub Skill Evaluation</h3>
            <div className="flex flex-col xl:flex-row gap-5 items-start">
              {/* Chart */}
              <div className="w-full xl:flex-1 min-w-0">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={difficultyData} barGap={4} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="total" fill="#d1d5db" radius={[4, 4, 0, 0]} name="Total Marks" />
                    <Bar dataKey="scored" fill="#6366f1" radius={[4, 4, 0, 0]} name="Marks Obtained" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="flex flex-row xl:flex-col gap-2 w-full xl:w-44 flex-wrap">
                {subSkillLegend.map(({ score, label, color }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-3 flex-1 xl:flex-none"
                    style={{ borderLeft: `3px solid ${color}` }}
                  >
                    <span className="font-bold text-sm text-gray-800 w-6 flex-shrink-0">{score}</span>
                    <span className="text-xs text-gray-500 leading-tight">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Result_summary;