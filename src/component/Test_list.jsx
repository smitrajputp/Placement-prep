import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const COLUMNS = ['Exam', 'Difficulty', 'Due Date', 'Status', 'Time', 'Action'];

const CATEGORIES = [
  { label: 'Frontend Web Technology', key: 'Frontend Web technology', route: '/Quiz' },
  { label: 'Database Technology',     key: 'Database technology',     route: '/Code_quiz' },
  { label: 'DSA',                     key: 'DSA',                     route: '/Code_quiz' },
];

/* ── Desktop table row ─────────────────────────────────────── */
const TableRow = ({ user, route }) => (
  <tr className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
    <td className="px-4 py-3 text-sm text-gray-800">{user.test_name}</td>
    <td className="px-4 py-3 text-sm text-gray-600">{user.defficuity}</td>
    <td className="px-4 py-3 text-sm text-gray-600">{user.due_date}</td>
    <td className="px-4 py-3 text-sm">
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        user.status === 'over'
          ? 'bg-red-100 text-red-700'
          : 'bg-green-100 text-green-700'
      }`}>
        {user.status}
      </span>
    </td>
    <td className="px-4 py-3 text-sm text-gray-600">{user.avg_test} min</td>
    <td className="px-4 py-3">
      <Link
        to={`${route}/${user._id}`}
        className={`inline-flex items-center justify-center px-4 h-8 rounded-lg text-white text-sm font-medium transition-opacity ${
          user.status === 'over'
            ? 'bg-red-500 pointer-events-none opacity-70'
            : 'bg-green-500 hover:bg-green-600'
        }`}
      >
        {user.status === 'over' ? 'Closed' : 'View Test'}
      </Link>
    </td>
  </tr>
);

/* ── Mobile card ───────────────────────────────────────────── */
const MobileCard = ({ user, route }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
    <div className="flex items-start justify-between gap-2 mb-3">
      <h4 className="font-semibold text-gray-800 text-sm leading-snug flex-1">{user.test_name}</h4>
      <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
        user.status === 'over' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
      }`}>
        {user.status}
      </span>
    </div>

    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-gray-500 mb-4">
      <div><span className="font-medium text-gray-600">Difficulty: </span>{user.defficuity}</div>
      <div><span className="font-medium text-gray-600">Time: </span>{user.avg_test} min</div>
      <div><span className="font-medium text-gray-600">Due: </span>{user.due_date}</div>
    </div>

    <Link
      to={`${route}/${user._id}`}
      className={`w-full flex items-center justify-center h-9 rounded-lg text-white text-sm font-medium transition-opacity ${
        user.status === 'over'
          ? 'bg-red-500 pointer-events-none opacity-70'
          : 'bg-green-500 hover:bg-green-600'
      }`}
    >
      {user.status === 'over' ? 'Closed' : 'View Test'}
    </Link>
  </div>
);

/* ── Category Section ──────────────────────────────────────── */
const CategorySection = ({ label, rows, route }) => (
  <section className="mb-8">
    {/* Section header */}
    <div className="bg-gray-100 border border-gray-200 rounded-t-lg px-4 py-2.5">
      <span className="font-semibold text-gray-700 text-sm sm:text-base">{label}</span>
    </div>

    {/* Desktop table */}
    <div className="hidden md:block  overflow-x-auto border border-t-0 border-gray-200 rounded-b-lg">
      <table className="w-full text-left">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {COLUMNS.map((col) => (
              <th key={col} className="px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {rows.length > 0 ? (
            rows.map((user) => <TableRow key={user._id} user={user} route={route} />)
          ) : (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-sm text-gray-400">
                No tests available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    {/* Mobile cards */}
    <div className="md:hidden mt-2 flex flex-col gap-3">
      {rows.length > 0 ? (
        rows.map((user) => <MobileCard key={user._id} user={user} route={route} />)
      ) : (
        <p className="text-center text-sm text-gray-400 py-6">No tests available</p>
      )}
    </div>
  </section>
);

/* ── Main Component ────────────────────────────────────────── */
const Test_list = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('http://localhost:5000/note/data')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 text-gray-400 text-sm">
        Loading tests…
      </div>
    );
  }

  return (
    <div className="px-3   sm:px-5 lg:px-8 py-6">
      {CATEGORIES.map(({ label, key, route }) => (
        <CategorySection
          key={key}
          label={label}
          rows={data.filter((u) => u.exam_type === key)}
          route={route}
        />
      ))}
    </div>
  );
};

export default Test_list;