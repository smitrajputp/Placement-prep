import React from 'react';
import Navbar from './navbar';
import Sidenav from './Sidenav';
import Result_page from '../component/Result_page';

const Result = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f2f7fb]">

      {/* Sidebar */}
      <Navbar />

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">
        <Sidenav />

        

        {/* Page content */}
        <main className="flex-1  overflow-y-auto">
          <Result_page />
        </main>

      </div>
    </div>
  );
};

export default Result;