import React from 'react';
import Navbar from './navbar';
import Sidenav from './Sidenav';
import Dash_1 from '../component/Dash_1';
import Dash_2 from '../component/Dash_2';
import Left_component from '../component/Left_component';
import Right_componet from '../component/Right_componet';
import Prog_chart1 from '../component/Prog_chart1';

const Dashboard = () => {
  return (
    // Outer shell: sidebar + main column
    <div className="flex h-screen bg-[#f2f7fb] ">

      {/* ── Sidebar (Navbar) ─────────────────────────────────────
          On mobile it renders as a fixed drawer (handled inside Navbar).
          On md+ it is a static column that sets its own width.        */}
      <Navbar />

      {/* ── Main Column ─────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-scroll">

        {/* Top bar */}
        <Sidenav />

        {/* Scrollable content area */}
        <main className="flex-1 overflow-y-auto px-3 sm:px-5 lg:px-8 py-6 space-y-8">

          {/* Stat cards row */}
          <Dash_1 />

          {/* Donut cards row */}
          <Dash_2 />

          {/* Left + Right panels */}
          <div className="flex ml-10 flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0">
              <Left_component />
            </div>
            <div className="flex-1 min-w-0">
              <Right_componet />
            </div>
          </div>

          {/* Skill Performance chart */}
          <div className="bg-white border border-white rounded-xl shadow-lg w-full max-w-4xl mx-auto">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-medium px-6 py-5 border-b border-gray-100">
              Skill Performance
            </h2>
            <div className="p-4 sm:p-6">
              <Prog_chart1 />
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default Dashboard;