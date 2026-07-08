import React from 'react';

const cards = [
  {
    title: 'No of Test',
    color: '#3b7ddd',
    percent: 60,
    label: 'Test',
  },
  {
    title: 'Average Test Score',
    color: '#eeba03',
    percent: 80,
    label: 'Score',
  },
  {
    title: 'Strongest Subject',
    color: '#0b2363',
    percent: 70,
    label: 'DBMS',
  },
  {
    title: 'Weak Subject',
    color: '#d9263e',
    percent: 40,
    label: 'DSA',
  },
];

const DonutChart = ({ color, percent }) => (
  <div
    className="h-24 w-24 sm:h-28 sm:w-28 rounded-full flex items-center justify-center flex-shrink-0"
    style={{
      background: `conic-gradient(${color} 0% ${percent}%, #dfddfa ${percent}% 100%)`,
    }}
  >
    <div className="bg-white h-[78px] w-[78px] sm:h-[90px] sm:w-[90px] rounded-full" />
  </div>
);

const StatCard = ({ title, color, percent, label }) => (
  <div className="flex flex-col bg-white rounded-xl shadow-lg overflow-hidden w-full sm:w-64 md:w-60 lg:w-64">
    {/* Header */}
    <div
      className="flex items-center justify-center h-16 sm:h-20 px-4 text-white text-lg sm:text-xl font-semibold text-center"
      style={{ backgroundColor: color }}
    >
      {title}
    </div>

    {/* Body */}
    <div className="flex items-center gap-4 sm:gap-6 p-4 sm:p-5">
      <DonutChart color={color} percent={percent} />
      <div className="flex flex-col gap-1">
        <span className="text-xl sm:text-2xl text-gray-700">{label}</span>
        <span
          className="text-2xl sm:text-3xl font-bold"
          style={{ color }}
        >
          {percent}%
        </span>
      </div>
    </div>
  </div>
);

const Dash_2 = () => {
  return (
    <div className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 justify-items-center">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>
    </div>
  );
};

export default Dash_2;