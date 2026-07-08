import { Bot, FileText, HomeIcon, TrendingUp, Menu, X } from "lucide-react";
import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/", icon: HomeIcon, label: "Dashboard" },
  { to: "/test", icon: FileText, label: "Test Page" },
  { to: "/result", icon: TrendingUp, label: "Result Page" },
  { to: "/Ai_mock", icon: Bot, label: "AI Mock Interview" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);

  // Close sidebar on route change or outside click (Escape key support)
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* ── Mobile Top Bar ─────────────────────────────────────── */}
      <header className="md:hidden fixed top-0 inset-x-0 z-50 flex items-center justify-between px-5 py-3 bg-[#1b2d3e] shadow-lg">
        <div className="flex items-center gap-2">
          <img src="prep_logo.png" alt="Prep logo" className="h-9 w-auto" />
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="p-2 rounded-lg text-white hover:bg-white/10 active:bg-white/20 transition-colors"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* ── Backdrop (mobile only) ─────────────────────────────── */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside
        className={`
          fixed top-0 left-0 h-screen w-64 bg-[#1b2d3e] z-50
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:w-60 md:h-screen md:flex
          shadow-2xl md:shadow-none
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 pt-5 pb-2">
          <img src="prep_logo.png" alt="Prep logo" className="h-16 w-auto" />
          {/* Close btn visible only on mobile inside sidebar */}
          <button
            className="md:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Divider */}
        <div className="mx-4 mt-2 mb-6 h-px bg-white/10" />

        {/* Nav Links */}
        <nav className="flex flex-col gap-1 px-3 flex-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                 transition-all duration-200
                 ${
                   isActive
                     ? "bg-blue-500/20 text-blue-300 shadow-inner"
                     : "text-white/70 hover:bg-white/8 hover:text-white"
                 }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={`flex-shrink-0 transition-colors ${
                      isActive ? "text-blue-300" : "text-white/50"
                    }`}
                  />
                  <span>{label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-5 mt-auto">
          <p className="text-xs text-white/25 text-center tracking-wide">
            © 2025 Prep
          </p>
        </div>
      </aside>

      {/* ── Spacer so page content clears the mobile top bar ──── */}
      <div className="md:hidden h-[52px]" />
    </>
  );
};

export default Navbar;