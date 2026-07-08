import { Bell, Search, User2Icon, X } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import Notification from '../component/Notification';

const Sidenav = () => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  // Auto-focus search input when opened
  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  // Close notification panel on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    if (showNotif) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [showNotif]);

  return (
    <header className="relative w-full bg-white shadow-[0_4px_6px_-4px_rgba(0,0,0,0.15)]">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 md:px-8 max-w-screen-xl mx-auto">

        {/* ── Search ───────────────────────────────────────── */}
        <div className="flex items-center gap-2">
          {/* Collapsed icon (mobile) */}
          {!searchOpen && (
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
              aria-label="Open search"
            >
              <Search size={20} />
            </button>
          )}

          {/* Expanded search bar */}
          {searchOpen && (
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 w-48 sm:w-64 md:w-80 transition-all">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search..."
                className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close search"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* ── Right Actions ─────────────────────────────────── */}
        <div className="flex items-center gap-2 sm:gap-4">

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotif((v) => !v)}
              className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {/* Unread badge */}
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </button>

            {/* Notification Panel */}
            {showNotif && (
              <div className="absolute right-0 mt-2 z-50">
                <Notification />
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="hidden sm:block h-6 w-px bg-gray-200" />

          {/* User Profile */}
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0 group-hover:bg-gray-200 transition-colors">
              <User2Icon size={16} className="text-gray-600" />
            </div>
            {/* Name hidden on very small screens */}
            <span className="hidden sm:block text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors whitespace-nowrap">
              John Doe
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Sidenav;