import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const OPTIONS = ['option1', 'option2', 'option3', 'option4'];

const Quiz_show = () => {
  const { quizId } = useParams();
  const [data, setData] = useState([]);
  const [answer, setAnswer] = useState([]);
  const [ind, setInd] = useState(1);
  const [answers, setAnswers] = useState({});
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    axios.get('http://localhost:5000/note/quiz/data').then((r) => setData(r.data)).catch(console.error);
  }, []);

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
  .then((r) => setAnswer(r.data))
  .catch(console.error);

}, [quizId]);

  const o_quiz = data.find((u) => u.quiz_id._id.toString() === quizId);
  const questions = o_quiz?.questions || [];
  const size = questions.length;

  // Populate answers from submission
  useEffect(() => {
    if (!answer?.answers) return;
    const formatted = {};
    answer.answers.forEach((ans, i) => {
      const obj = { option1: false, option2: false, option3: false, option4: false };
      ans.selectedOptions.forEach((opt) => { obj[opt] = true; });
      formatted[i] = obj;
    });
    setAnswers(formatted);
  }, [answer]);

  const inc = () => setInd((p) => Math.min(p + 1, size));
  const dec = () => setInd((p) => Math.max(p - 1, 1));

  const getResult = (index) => {
    const selected = answer?.answers?.[index]?.selectedOptions?.[0];
    const correct = questions[index]?.q_answer;
    if (!selected) return 'unattempted';
    return selected === correct ? 'correct' : 'incorrect';
  };

  const correctCount = questions.filter((_, i) => getResult(i) === 'correct').length;
  const incorrectCount = questions.filter((_, i) => getResult(i) === 'incorrect').length;

  const totalmark = questions.reduce((sum, q, i) => {
    const selected = answer?.answers?.[i]?.selectedOptions?.[0];
    return selected === q.q_answer ? sum + q.q_marks : sum;
  }, 0);

  const totalquestionmark = questions.reduce((sum, q) => (q.q_answer ? sum + q.q_marks : sum), 0);

  const currentQ = questions[ind - 1];

  const getMarks = (index) => {
    const isCorrect = getResult(index) === 'correct';
    const marks = questions[index]?.q_marks ?? 0;
    return isCorrect
      ? `You got ${marks} / ${marks} on this question`
      : `You got 0 / ${marks} on this question`;
  };

  const getBtnColor = (i) => {
    if (ind - 1 === i) return 'bg-blue-500 text-white';
    const r = getResult(i);
    if (r === 'correct') return 'bg-green-500 text-white';
    if (r === 'incorrect') return 'bg-red-500 text-white';
    return 'bg-gray-200 text-gray-600';
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-[#e8e8e8]">

      {/* ── Main Question Panel ──────────────────────────── */}
      <div className="flex-1 overflow-y-auto flex flex-col min-w-0">

        {/* Title */}
        <div className="bg-[#e8e8e8] px-4 py-5 text-center">
          <h1 className="font-medium text-xl sm:text-2xl lg:text-4xl leading-tight">
            Online Test: {o_quiz?.quiz_id?.test_name}
          </h1>
        </div>

        {/* Question Card */}
        <div className=" mx-3 sm:mx-6 lg:mx-8 mb-4 bg-white rounded-xl p-5 sm:p-8 overflow-y-auto">
          <span className="text-lg sm:text-2xl font-medium text-[#3d3b3b]">
            Quant: Question {ind}
          </span>
          <hr className="mt-4 mb-6 border-gray-200" />

          <p className="text-base sm:text-lg text-gray-800 mb-6">{currentQ?.question}</p>

          {/* Options — read-only review */}
          <div className="flex flex-col gap-4 mb-8">
            {OPTIONS.map((opt) => {
              const isSelected = answers[ind - 1]?.[opt] || false;
              const isCorrect = currentQ?.q_answer === opt;
              return (
                <label
                  key={opt}
                  className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                    isCorrect
                      ? 'border-green-400 bg-green-50'
                      : isSelected && !isCorrect
                      ? 'border-red-300 bg-red-50'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="mt-1 h-5 w-5 flex-shrink-0 accent-blue-500"
                    checked={isSelected}
                    readOnly
                  />
                  <span className="text-base sm:text-lg text-gray-700">
                    {currentQ?.options?.[opt]}
                  </span>
                  {isCorrect && (
                    <span className="ml-auto text-xs font-semibold text-green-600 flex-shrink-0">✔ Correct</span>
                  )}
                </label>
              );
            })}
          </div>

          {/* Correct Answer */}
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm sm:text-base">
            <span className="font-bold text-green-800">Correct Answer: </span>
            <span className="text-green-700">{currentQ?.q_answer}</span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="bg-[#e8e8e8] px-3 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1">
            <button
              onClick={dec}
              className="flex items-center h-10 px-5 bg-blue-400 hover:bg-blue-500 text-white text-base sm:text-xl rounded-l-2xl transition-colors"
            >
              Prev
            </button>
            <button
              onClick={inc}
              className="flex items-center h-10 px-5 bg-blue-400 hover:bg-blue-500 text-white text-base sm:text-xl rounded-r-2xl transition-colors"
            >
              Next
            </button>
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
              to="/result"
              className="h-10 px-5 bg-blue-400 hover:bg-blue-500 text-white text-sm sm:text-base font-medium rounded-lg flex items-center transition-colors"
            >
              ← Back
            </Link>
          </div>
        </div>
      </div>

      {/* ── Side Panel ──────────────────────────────────── */}
      {panelOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 z-30"
          onClick={() => setPanelOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 right-0 h-full w-72 bg-white z-40 overflow-y-auto
        transform transition-transform duration-300
        ${panelOpen ? 'translate-x-0' : 'translate-x-full'}
        lg:relative lg:translate-x-0 lg:w-64 xl:w-72 lg:h-screen lg:flex-shrink-0
      `}>
        {/* Close on mobile */}
        <button
          className="lg:hidden absolute top-3 right-3 text-gray-400 hover:text-gray-700"
          onClick={() => setPanelOpen(false)}
        >
          ✕
        </button>

        {/* Your Marks */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-16">
          <span className="text-xl sm:text-2xl font-medium">Your Marks</span>
        </div>
        <div className="bg-white p-5 text-center text-sm sm:text-base font-medium text-gray-700 border-b border-gray-100">
          {getMarks(ind - 1)}
        </div>

        {/* Quiz Grid */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-14">
          <span className="text-xl font-medium">QUIZ</span>
        </div>
        <div className="px-4 py-5 grid grid-cols-5 gap-2 max-h-56 overflow-y-auto">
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
            { count: incorrectCount, color: 'bg-red-500 text-white',   label: 'Incorrect Answer' },
            { count: correctCount,   color: 'bg-green-500 text-white', label: 'Correct Answer' },
          ].map(({ count, color, label }) => (
            <div key={label} className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0 ${color}`}>
                {count}
              </div>
              <span className="text-sm text-gray-700">{label}</span>
            </div>
          ))}
        </div>

        {/* Total Marks */}
        <div className="bg-[#e3e3e3] flex justify-center items-center h-14">
          <span className="text-xl font-medium">Total Marks</span>
        </div>
        <div className="bg-white p-5 text-center">
          <span className="text-xl sm:text-2xl font-semibold text-gray-800">
            {totalmark} / {totalquestionmark}
          </span>
        </div>
      </aside>
    </div>
  );
};

export default Quiz_show;