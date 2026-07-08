import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import TestClock from './TestClock';

const OPTIONS = ['option1', 'option2', 'option3', 'option4'];

const Quiz = () => {
  const { quizId } = useParams();
  const [data, setData] = useState([]);
  const [ind, setInd] = useState(1);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    axios
      .get('http://localhost:5000/note/quiz/data')
      .then((res) => setData(res.data))
      .catch(console.error);
  }, []);

  const o_quiz = data.find((u) => u.quiz_id._id.toString() === quizId);
  const questions = o_quiz?.questions || [];
  const size = questions.length;

  const attemptedCount = Object.values(answers).filter(
    (q) => q && Object.values(q).some((v) => v === true)
  ).length;
  const markedCount = Object.values(marked).filter((v) => v === true).length;
  const remainingCount = size - attemptedCount;

  const inc = () => setInd((p) => Math.min(p + 1, size));
  const dec = () => setInd((p) => Math.max(p - 1, 1));

  const handleOption = (optKey, checked) => {
    setAnswers((prev) => ({
      ...prev,
      [ind - 1]: { ...prev[ind - 1], [optKey]: checked },
    }));
    if (checked) setMarked((prev) => ({ ...prev, [ind - 1]: false }));
  };

  const handleMarkLater = () =>
    setMarked((prev) => ({ ...prev, [ind - 1]: true }));

  const buildSubmitPayload = () => ({
    quizId,
    totalQuestions: size,
    attemptedCount,
    answers: questions.map((q, i) => ({
      questionId: q._id,
      selectedOptions: Object.entries(answers[i] || {})
        .filter(([, v]) => v === true)
        .map(([k]) => k),
    })),
  });

 const handleSubmit = () => {
  const token = localStorage.getItem("token");

  axios.post(
    "http://localhost:5000/quiz/submit",
    buildSubmitPayload(),
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )
  .then((res) => console.log(res.data))
  .catch(console.error);
};

  const currentQ = questions[ind - 1];

  const getBtnColor = (i) => {
    if (ind - 1 === i) return 'bg-blue-500 text-white';
    if (marked[i]) return 'bg-red-500 text-white';
    if (Object.values(answers[i] || {}).some((v) => v)) return 'bg-green-500 text-white';
    return 'bg-gray-200 text-gray-700';
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-[#e8e8e8]">

      {/* ── Main Question Panel ──────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

        {/* Title */}
        <div className="bg-[#e8e8e8] px-4 py-5 text-center">
          <h1 className="font-medium text-xl sm:text-2xl lg:text-4xl leading-tight">
            Online Test: {o_quiz?.quiz_id?.test_name}
          </h1>
        </div>

        {/* Question Card */}
        <div className="flex-1 mx-3 sm:mx-6 lg:mx-8 mb-4 bg-white rounded-xl p-5 sm:p-8 ">
          <span className="text-lg sm:text-2xl font-medium text-[#3d3b3b]">
            Quant : Question {ind}
          </span>
          <hr className="mt-4 mb-6 border-gray-200" />

          <p className="text-base sm:text-lg text-gray-800 mb-6">{currentQ?.question}</p>

          <div className="flex flex-col gap-4">
            {OPTIONS.map((opt) => (
              <label
                key={opt}
                className="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5 flex-shrink-0 accent-blue-500 cursor-pointer"
                  checked={answers[ind - 1]?.[opt] || false}
                  onChange={(e) => handleOption(opt, e.target.checked)}
                />
                <span className="text-base sm:text-lg text-gray-700 group-hover:text-gray-900 transition-colors">
                  {currentQ?.options?.[opt]}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-[#e8e8e8] px-3 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <button
              onClick={handleMarkLater}
              className="h-10 px-4 bg-red-500 hover:bg-red-600 text-white text-sm sm:text-base rounded-lg transition-colors"
            >
              Mark For Later
            </button>
            <div className="flex">
              <button
                onClick={dec}
                className="h-10 px-5 bg-blue-400 hover:bg-blue-500 text-white text-base sm:text-xl rounded-l-2xl transition-colors"
              >
                Prev
              </button>
              <button
                onClick={inc}
                className="h-10 px-5 bg-blue-400 hover:bg-blue-500 text-white text-base sm:text-xl rounded-r-2xl ml-0.5 transition-colors"
              >
                Next
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile panel toggle */}
            <button
              className="lg:hidden h-10 px-4 bg-gray-700 text-white text-sm rounded-lg"
              onClick={() => setPanelOpen((o) => !o)}
            >
              Quiz Panel
            </button>
            <Link
              to="/test"
              onClick={handleSubmit}
              className="h-10 px-5 bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base rounded-xl flex items-center transition-colors"
            >
              Submit Test
            </Link>
          </div>
        </div>
      </div>

      {/* ── Side Panel ──────────────────────────────────── */}
      {/* Overlay on mobile */}
      {panelOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setPanelOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 right-0 h-full w-72 bg-white z-40 overflow-y-auto
          transform transition-transform duration-300
          ${panelOpen ? 'translate-x-0' : 'translate-x-full'}
          lg:relative lg:translate-x-0 lg:w-64 xl:w-72 lg:h-screen lg:flex-shrink-0
        `}
      >
        {/* Close on mobile */}
        <button
          className="lg:hidden absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-xl"
          onClick={() => setPanelOpen(false)}
        >
          ✕
        </button>

        {/* Time Left */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-16">
          <span className="text-xl sm:text-2xl font-medium">Time Left</span>
        </div>
        <div className="bg-white p-2">
          <TestClock initialSeconds={3661} />
        </div>

        {/* Quiz Grid */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-14">
          <span className="text-xl font-medium">QUIZ</span>
        </div>
        <div className="px-4 py-5 grid grid-cols-5 gap-2 overflow-y-auto max-h-56 ">
          {questions.map((_, i) => (
            <button
              key={i}
              onClick={() => { setInd(i + 1); setPanelOpen(false); }}
              className={`h-11 w-11 rounded-tl-2xl text-base font-semibold flex items-center justify-center transition-colors ${getBtnColor(i)}`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-14">
          <span className="text-xl font-medium">Questions</span>
        </div>
        <div className="p-5 flex flex-col gap-3">
          {[
            { count: remainingCount, color: 'bg-gray-200', label: 'Remaining' },
            { count: attemptedCount, color: 'bg-green-500 text-white', label: 'Attempted' },
            { count: markedCount,    color: 'bg-red-500 text-white',   label: 'Marked Later' },
          ].map(({ count, color, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${color}`}>
                {count}
              </div>
              <span className="text-sm text-gray-700">{label}</span>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
};

export default Quiz;