import React from 'react';

const activities = [
  { label: 'AI Mock Interview', meta: '22 min ago' },
  { label: 'SQL Test', meta: 'Score 72%' },
];

const Right_componet = () => {
  return (
    <div className="w-full bg-white shadow-xl rounded-2xl overflow-hidden">
      <h2 className="font-medium text-xl sm:text-2xl lg:text-3xl p-5 border-b border-gray-100">
        Recent Activity
      </h2>

      <ul className="flex flex-col divide-y divide-gray-100">
        {activities.map(({ label, meta }) => (
          <li
            key={label}
            className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0" />
              <span className="text-sm sm:text-base text-gray-800 font-medium">{label}</span>
            </div>
            <span className="text-xs sm:text-sm text-gray-400 whitespace-nowrap ml-4">{meta}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Right_componet;