import React from 'react';
import { FileText } from 'lucide-react';

const Test_nav = () => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 w-full px-4 sm:px-6 py-4 sm:py-5">

      {/* Left — Icon + Title */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 flex-shrink-0 bg-[#469afc] flex items-center justify-center rounded-lg">
          <FileText size={22} color="white" />
        </div>
        <div className="flex flex-col leading-tight">
          <h3 className="text-base sm:text-lg font-bold text-gray-800">Test Page</h3>
          <span className="text-xs sm:text-sm text-gray-500">View Your All Tests</span>
        </div>
      </div>

      {/* Right — Breadcrumb */}
      <div className="flex items-center gap-1.5 text-gray-400 text-sm sm:text-base">
        <FileText size={14} className="flex-shrink-0 text-gray-400" />
        <span>/</span>
        <span className="text-gray-600 font-medium">Test Page</span>
      </div>

    </div>
  );
};

export default Test_nav;