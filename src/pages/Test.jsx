import React from 'react';
import Navbar from './navbar';      // LEFT sidebar
import Sidenav from './Sidenav';    // TOP bar
import Test_nav from '../component/Test_nav';
import Test_list from '../component/Test_list';

const Test = () => {
  return (
    <div className="flex h-screen bg-[#f2f7fb]">

      {/* LEFT SIDEBAR */}
      <Navbar />

      {/* RIGHT SIDE */}
      <div className="flex flex-col flex-1">

        {/* TOP NAVBAR */}
        <Sidenav />

        {/* SCROLLABLE CONTENT */}
        <main className="flex-1 overflow-y-auto p-4">
          <Test_nav />
          <Test_list />
        </main>

      </div>
    </div>
  );
};

export default Test;