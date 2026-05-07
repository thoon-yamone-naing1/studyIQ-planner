import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { UserDto } from "../../model/UserDto";
import FooterComponent from "./FooterComponent"; // Ensure path is correct

export default function ProgressComponent() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract user from navigation state
  const user = (location.state?.userData as UserDto) || null;

  // --- YOUR ORIGINAL LOGIC (Unchanged) ---
  const { total, completed, percentage } = useMemo(() => {
    const tasks = user?.tasks || [];
    const totalCount = tasks.length;
    const completedCount = tasks.filter((t) => t.completed).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    
    return { total: totalCount, completed: completedCount, percentage: percent };
  }, [user]);

  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6">
      
      {/* YOUR ORIGINAL STYLING (Unchanged) */}
      <div className="relative group w-full max-w-md mx-auto p-[1px] rounded-[2.5rem] transition-all duration-500 hover:scale-[1.02] mt-auto">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-transparent to-emerald-500/20 rounded-[2.5rem] blur-xl opacity-50" />
        
        <div className="relative bg-[#0b1224]/90 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 flex flex-col items-center shadow-2xl overflow-hidden">
          
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

          <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-10 z-10">
            Mission Completion
          </h3>

          <div className="relative flex items-center justify-center mb-10">
            <svg className="w-52 h-52 transform -rotate-90" viewBox="0 0 176 176">
              <circle cx="88" cy="88" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" className="text-white/[0.03]" />
              <circle
                cx="88" cy="88" r={radius}
                stroke="url(#progGradient)"
                strokeWidth="10"
                fill="transparent"
                strokeDasharray={circumference}
                style={{ 
                  strokeDashoffset: isNaN(strokeDashoffset) ? circumference : strokeDashoffset, 
                  transition: "stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)" 
                }}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="progGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-5xl font-black text-white italic tracking-tighter">
                {percentage}<span className="text-indigo-500 text-2xl">%</span>
              </span>
              <span className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-2">
                {total === 0 ? "No Active Data" : "Uplink Active"}
              </span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-6 border-t border-white/5 pt-8 z-10">
            <div className="text-center">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Plans</p>
              <p className="text-2xl font-mono text-white tracking-tighter">{total}</p>
            </div>
            <div className="text-center border-l border-white/5">
              <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-1">Success</p>
              <p className="text-2xl font-mono text-emerald-400 tracking-tighter">{completed}</p>
            </div>
          </div>

          <div className="mt-10 pt-4 w-full border-t border-white/5 flex items-center justify-between opacity-50">
             <span className="text-[8px] font-black text-white uppercase tracking-widest">
               ID: {user?.username || "---"}
             </span>
             <span className="text-[8px] font-bold text-amber-400">
               ⭐ {user?.status?.totalStarsCollected || 0}
             </span>
          </div>
        </div>
      </div>

      {/* Navigation Return Button */}
      <button 
        onClick={() => navigate(-1)}
        className="mt-8 mb-20 text-slate-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-[0.3em]"
      >
        ← Return to My Planner
      </button>

      {/* ADDED FOOTER HERE */}
      <FooterComponent />
      
    </div>
  );
}