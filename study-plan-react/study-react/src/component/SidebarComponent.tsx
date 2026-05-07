import React from 'react';
import { Link } from 'react-router-dom';

// Added user to destructuring
export default function SidebarComponent({ isOpen, user }: { isOpen: boolean, user: any }) {
  
  return (
    <aside
      className={`fixed left-0 top-16 w-64 h-[calc(100vh-64px)] bg-[#020617] border-r border-white/5 z-50 transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex flex-col h-full py-8 px-4">
        <div className="space-y-2">
          <p className="px-4 text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em] mb-6">
            Operations
          </p>

          {/* MY PLANNER */}
          <Link
            to="/study-tasks"
            className="flex items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 group"
          >
            <svg className="w-5 h-5 text-slate-500 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <span className="text-xs font-bold tracking-widest uppercase">My Planner</span>
          </Link>

           {/* BRAIN GAMES (Highlighted) */}
          <Link
            to="/games"
            className="flex items-center gap-4 px-4 py-3 rounded-lg bg-indigo-500/5 border border-indigo-500/10 text-indigo-400 hover:bg-indigo-500/10 transition-all duration-300 group"
          >
            <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-xs font-bold tracking-widest uppercase">Brain Games</span>
          </Link>

          {/* SCHEDULE */}
          <Link
            to="/schedule"
            className="flex items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 group"
          >
            <svg className="w-5 h-5 text-slate-500 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs font-bold tracking-widest uppercase">Schedule</span>
          </Link>

         

          {/* PROGRESS (Formerly Stats) */}
          <Link
            to="/progress"
            // BINDING: Pass the user data into the route state
            state={{ userData: user }} 
            className="flex items-center gap-4 px-4 py-3 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-300 group"
          >
            <svg className="w-5 h-5 text-slate-500 group-hover:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span className="text-xs font-bold tracking-widest uppercase">Progress</span>
          </Link>
        </div>

        <div className="mt-auto px-4 pb-4">
          <div className="p-4 rounded-xl bg-gradient-to-b from-slate-900 to-transparent border border-white/5">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
              Unlock your potential <br /> through focus.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}