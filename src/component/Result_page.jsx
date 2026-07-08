import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

// ✅ Function — reads token fresh at request time, not at module load
const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

const SubmissionCard = ({ quizName, totalQuestions, avgTime, viewLink }) => (
  <div className="bg-white rounded-xl shadow-md p-5 flex flex-col gap-3 hover:shadow-lg transition-shadow w-full">
    <span className="text-sm sm:text-base font-semibold text-green-600">✔ Test Complete</span>
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col text-sm text-gray-700 gap-1 min-w-0">
        <span className="font-medium truncate">Quiz: {quizName}</span>
        <div className="flex flex-wrap gap-3 text-gray-500 text-xs sm:text-sm">
          <span>Questions: {totalQuestions}</span>
          <span>Time: {avgTime} min</span>
        </div>
      </div>
      <Link
        to={viewLink}
        className="flex-shrink-0 text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors whitespace-nowrap"
      >
        View Summary →
      </Link>
    </div>
  </div>
);

const SectionHeading = ({ title }) => (
  <h2 className="px-4 sm:px-8 lg:px-10 pt-8 pb-4 font-semibold text-xl sm:text-2xl lg:text-3xl text-gray-800">
    {title}
  </h2>
);

const EmptyState = ({ message }) => (
  <p className="col-span-full text-sm text-gray-400 py-6 text-center">{message}</p>
);

const Result_page = () => {
  const [submissions, setSubmissions] = useState([]);
  const [codeSubmissions, setCodeSubmissions] = useState([]);
  const [quizMeta, setQuizMeta] = useState([]);
  const [codeMeta, setCodeMeta] = useState([]);
  const [loadingQuiz, setLoadingQuiz] = useState(true);
  const [loadingCode, setLoadingCode] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:5000/note/quiz/submission', getAuthHeaders())
      .then((res) => setSubmissions(res.data))
      .catch(console.error)
      .finally(() => setLoadingQuiz(false));
  }, []);

  useEffect(() => {
    axios.get('http://localhost:5000/note/code/submission', getAuthHeaders())
      .then((res) => setCodeSubmissions(res.data))
      .catch(console.error)
      .finally(() => setLoadingCode(false));
  }, []);

  useEffect(() => {
    axios.get('http://localhost:5000/note/data')
      .then((res) => setQuizMeta(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    axios.get('http://localhost:5000/api/problems')
      .then((res) => setCodeMeta(res.data))
      .catch(console.error);
  }, []);

  const getQuizMeta = (quizId) =>
    quizMeta.find((item) => item._id.toString() === quizId?.toString());

  const getCodeMeta = (quizId) =>
    codeMeta.find((item) => item.quiz_id?.toString() === quizId?.toString());

  return (
    <div className="min-h-screen min-w-full bg-[#f2f7fb] pb-10">

      <SectionHeading title="Quiz Submission List" />
      <div className="px-4 sm:px-8 lg:px-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {loadingQuiz ? (
          <p className="col-span-full text-sm text-gray-400 py-6 text-center">Loading...</p>
        ) : submissions.length > 0 ? (
          submissions.map((item) => {
            const meta = getQuizMeta(item.quizId);
            return (
              <SubmissionCard
                key={item._id}
                quizName={meta?.test_name ?? '—'}
                totalQuestions={item.totalQuestions}
                avgTime={meta?.avg_test ?? '—'}
                viewLink={`/result/${item.quizId}`}
              />
            );
          })
        ) : (
          <EmptyState message="No quiz submissions yet." />
        )}
      </div>

      <SectionHeading title="Code Submission List" />
      <div className="px-4 sm:px-8 lg:px-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {loadingCode ? (
          <p className="col-span-full text-sm text-gray-400 py-6 text-center">Loading...</p>
        ) : codeSubmissions.length > 0 ? (
          codeSubmissions.map((item) => {
            const meta = getCodeMeta(item.quizId);
            return (
              <SubmissionCard
                key={item._id}
                quizName={meta?.problems?.[0]?.title ?? item.quizId ?? '—'}
                totalQuestions={item.totalQuestion}
                avgTime={item.totalMarks ?? '—'}
                viewLink={`/result_code/${item.quizId}`}
              />
            );
          })
        ) : (
          <EmptyState message="No code submissions yet." />
        )}
      </div>

    </div>
  );
};

export default Result_page;