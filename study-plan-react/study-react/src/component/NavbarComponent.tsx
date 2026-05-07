import React from "react";
import { isLoggedIn } from "../service/AuthService";
import { Link, useNavigate } from "react-router-dom";

// points = 0 is the default value.
// When you pass points={1250} from StudyListComponent, it will show 1,250.
export default function NavbarComponent({ points = 0, onMenuToggle }) {
  const beLoggedIn = isLoggedIn();
  const navigator = useNavigate();
  

  const logoutHandler = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigator("/login");
    window.location.reload();
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-[60] bg-[#020617]/80 backdrop-blur-xl border-b border-white/5 h-16">
      <div className="max-w-full mx-auto px-6 h-full flex items-center justify-between">
        {/* Left Side: Menu Toggle & Logo */}
        <div className="flex items-center gap-6">
          {/* Menu Icon Button */}
          <button
            onClick={onMenuToggle}
            className="group flex items-center justify-center p-2 rounded-lg border border-white/0 hover:border-white/5 hover:bg-white/5 transition-all duration-300 focus:outline-none"
          >
            <div className="space-y-1.5">
              <span className="block w-5 h-0.5 bg-slate-400 group-hover:bg-indigo-400 transition-all duration-300"></span>
              <span className="block w-3 h-0.5 bg-slate-400 group-hover:bg-indigo-400 transition-all duration-300"></span>
              <span className="block w-5 h-0.5 bg-slate-400 group-hover:bg-indigo-400 transition-all duration-300"></span>
            </div>
          </button>

          {/* Logo Section */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-7 h-7 bg-indigo-600 rounded-md flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-transform group-hover:rotate-12">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-white font-bold text-lg tracking-tighter uppercase italic">
              Study<span className="text-indigo-500/80">IQ</span>
            </span>
          </div>
        </div>

        {/* Right Side: Navigation & User Data */}
        <div className="flex items-center gap-8">
          {/* Utility Links */}
          <div className="hidden md:flex items-center gap-6 border-r border-white/10 pr-8">
            <a
              href="#help"
              className="text-[10px] font-bold tracking-[0.2em] text-slate-500 hover:text-white uppercase transition-colors"
            >
              Help
            </a>
            <a
              href="#about"
              className="text-[10px] font-bold tracking-[0.2em] text-slate-500 hover:text-white uppercase transition-colors"
            >
              About
            </a>
            <a
              href="#contact"
              className="text-[10px] font-bold tracking-[0.2em] text-slate-500 hover:text-white uppercase transition-colors"
            >
              Contact Us
            </a>
          </div>

          <div className="flex items-center gap-6">
            {/* Notification Box */}
            <button className="relative p-2 text-slate-400 hover:text-indigo-400 transition-colors">
              <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,1)]"></span>
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </button>

            {/* Points Badge */}
            

            {/* Profile & Logout */}
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-white/10 cursor-pointer overflow-hidden ring-1 ring-white/5 hover:ring-indigo-500/50 transition-all">
                <div className="w-full h-full bg-gradient-to-tr from-indigo-500 to-purple-500 opacity-80"></div>
              </div>
              {!beLoggedIn && (
                <div className="flex items-center gap-4">
                  {/* Log In Button - Minimalist Ghost Style */}
                  <Link
                    to="/login"
                    className="text-[10px] font-bold tracking-widest text-slate-400 hover:text-white uppercase transition-all duration-300"
                  >
                    Log in
                  </Link>

                  {/* Sign Up Button - Indigo Glow Style */}
                  <Link
                    to="/register"
                    className="px-4 py-1.5 bg-indigo-600/10 border border-indigo-500/50 rounded-md text-[10px] font-bold text-indigo-400 uppercase tracking-widest hover:bg-indigo-600 hover:text-white hover:shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-all duration-300"
                  >
                    Sign up
                  </Link>
                </div>
              )}
              {beLoggedIn && (
                <button onClick={logoutHandler} className="text-[10px] font-bold tracking-widest text-red-500/70 hover:text-red-400 uppercase transition-colors">
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
