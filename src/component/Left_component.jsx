import React from 'react';

const skills = [
  { name: 'HTML',  percent: 50, color: 'yellow' },
  { name: 'DBMS',  percent: 60, color: 'yellow' },
  { name: 'OS',    percent: 70, color: '#22c55e' },
  { name: 'DSA',   percent: 40, color: '#ef4444' },
];

const SkillBar = ({ name, percent, color }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-center justify-between">
      <span className="text-sm sm:text-base font-medium text-gray-700">{name}</span>
      <span className="text-sm font-semibold text-gray-600">{percent}%</span>
    </div>
    <div className="w-full h-2 rounded-full bg-[#dfddfa] overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${percent}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

const Left_component = () => {
  return (
    <div className="w-full bg-white shadow-xl rounded-2xl overflow-hidden">
      <h2 className="font-medium text-xl sm:text-2xl lg:text-3xl p-5 border-b border-gray-100">
        Skill Performance
      </h2>
      <div className="flex flex-col gap-5 p-5">
        {skills.map((skill) => (
          <SkillBar key={skill.name} {...skill} />
        ))}
      </div>
    </div>
  );
};

export default Left_component;