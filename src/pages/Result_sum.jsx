import React from 'react';
import Navbar from './navbar';
import Sidenav from './Sidenav';
import Result_summary from '../component/Result_summary';

const Result_sum = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f2f7fb]">

      {/* Sidebar */}
      <Navbar />

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Top bar */}
        <Sidenav />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Result_summary />
        </main>

      </div>
    </div>
  );
};

export default Result_sum;