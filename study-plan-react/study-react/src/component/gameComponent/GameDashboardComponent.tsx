import React, { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import type { UserStatusDto } from "../../model/UserStatusDto";
import { getUserStatus } from "../../service/GameService";
import FooterComponent from "../FooterComponent";

export default function GameDashboardComponent() {
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showRules, setShowRules] = useState<boolean>(false);
  const navigator = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId)
        .then((response) => {
          setStatus(response.data);
          setLoading(false);
          
          const hasSeenRules = sessionStorage.getItem("hasSeenGameRules");
          if (!hasSeenRules) {
            setShowRules(true);
            sessionStorage.setItem("hasSeenGameRules", "true");
          }
        })
        .catch((err) => {
          console.error("Vault uplink failed", err);
          setLoading(false);
        });
    } else {
      navigator("/login");
    }
  }, [navigator]);

  // FIXED: Using the specific canUnlock boolean flags from your Backend
  const games = [
    {
      id: "catching-game",
      name: "Catching Money",
      desc: "High-speed reflex test. Capture coins while evading lethal bomb payloads.",
      unlocked: true,
      requirement: "Always Available",
      icon: "🪙",
      color: "border-t-pink-500",
    },
    {
      id: "reaction-click",
      name: "Reaction Click",
      desc: "Measure your reflex speed in milliseconds. Establish baseline focus.",
      unlocked: status?.canUnlockGame2 ?? false, 
      requirement: "2 Stars + 100 Points",
      icon: "⚡",
      color: "border-t-amber-400",
    },
    {
      id: "memory-match",
      name: "Memory Match",
      desc: "Flip cards to find pairs and boost cognitive recall speed.",
      unlocked: status?.canUnlockGame3 ?? false,
      requirement: "3 Stars + 200 Points",
      icon: "🧠",
      color: "border-t-purple-500",
    },
    {
      id: "stroop-test",
      name: "Stroop Test",
      desc: "Identify colors while ignoring text distractors. Focus training.",
      unlocked: status?.canUnlockGame4 ?? false,
      requirement: "4 Stars + 300 Points",
      icon: "🎨",
      color: "border-t-emerald-500",
    },
    {
      id: "sequence-game",
      name: "Sequence Game",
      desc: "Memorize and repeat numerical patterns. Short-term memory test.",
      unlocked: status?.canUnlockGame5 ?? false,
      requirement: "5 Stars + 400 Points",
      icon: "🔢",
      color: "border-t-blue-500",
    },
    {
      id: "path-finder",
      name: "Path Finder",
      desc: "Memorize and trace complex neural pathways. Enhances spatial logic and focus.",
      unlocked: status?.canUnlockGame6 ?? false,
      requirement: "6 Stars + 500 Points",
      icon: "🧭",
      color: "border-t-cyan-400",
    },
    {
      id: "sudoku",
      name: "Sudoku",
      desc: "Complete the 5x5 neural grid. Every row and column must contain digits 1-5.",
      unlocked: status?.canUnlockGame7 ?? false,
      requirement: "7 Stars + 600 Points",
      icon: "🧩",
      color: "border-t-indigo-500",
    }
  ];

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen items-center justify-center bg-[#0b1224]">
        <div className="w-12 h-12 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400 animate-pulse">Synchronizing...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1224] relative overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-5%] left-[-5%] w-[30%] h-[30%] bg-indigo-600/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-[20%] right-[-5%] w-[30%] h-[30%] bg-blue-600/20 rounded-full blur-[100px]" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-12 relative z-10 w-full flex-grow pb-32">
        
        <header className="mb-16 flex flex-wrap items-center justify-between gap-6 bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-xl shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-1 bg-indigo-500 h-10 rounded-full" />
            <div>
              <h1 className="text-2xl font-light text-white tracking-tight">
                Welcome, <span className="font-black italic text-transparent bg-clip-text bg-gradient-to-r from-white to-indigo-300">
                  {status?.username || "Agent"}
                </span>
              </h1>
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500 mt-1">Uplink Status: Secure</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex gap-4 items-center">
              <div className="text-right">
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Tasks</span>
                <span className="text-xl font-mono text-white leading-none">{status?.totalTasksCompleted || 0}</span>
              </div>
              <div className="h-8 w-[1px] bg-white/10" />
              <div className="text-right">
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Points</span>
                <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
              </div>
              <div className="h-8 w-[1px] bg-white/10" />
              <div className="text-right">
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Stars</span>
                <span className="text-xl font-mono text-amber-400 leading-none">{status?.totalStarsCollected || 0}</span>
              </div>
            </div>
            
            <button 
              onClick={() => setShowRules(true)}
              className="ml-4 w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg active:scale-95"
            >
              <span className="font-black text-lg italic">?</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12">
          {games.map((game) => (
            <div
              key={game.id}
              onClick={() => game.unlocked && navigator(`/games/${game.id}`)}
              className={`group relative flex flex-col h-full min-h-[360px] rounded-2xl border-t-4 transition-all duration-500 ${
                game.unlocked 
                ? "cursor-pointer bg-[#0f172a] border-transparent hover:-translate-y-3 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] hover:border-indigo-500/50" 
                : "cursor-not-allowed bg-[#161e31]/60 border-slate-700 opacity-90 shadow-none"
              } ${game.color}`}
            >
              <div className="p-8 flex flex-col h-full border border-white/5 rounded-b-2xl">
                <div className="mb-8 flex justify-between items-start">
                  <span className={`text-4xl transition-all duration-500 ${game.unlocked ? "grayscale-0 group-hover:scale-125 group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" : "grayscale opacity-50"}`}>
                    {game.icon}
                  </span>
                  {!game.unlocked ? (
                     <div className="flex flex-col items-end">
                       <span className="text-[8px] font-black text-slate-400 bg-white/5 border border-white/10 px-2 py-1 rounded">LOCKED</span>
                       <span className="text-[14px] mt-2 text-slate-600">🔒</span>
                     </div>
                  ) : (
                     <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,1)] animate-pulse" />
                  )}
                </div>
                
                <h3 className={`text-lg font-black uppercase tracking-tight mb-3 transition-colors ${game.unlocked ? "text-white" : "text-slate-500"}`}>
                  {game.name}
                </h3>
                <p className={`text-[13px] leading-relaxed mb-10 flex-grow ${game.unlocked ? "text-slate-400" : "text-slate-600 font-light"}`}>
                  {game.desc}
                </p>

                <div className="mt-auto">
                  {!game.unlocked ? (
                    <div className="pt-5 border-t border-white/10">
                      <p className="text-[8px] font-black text-indigo-400/60 uppercase tracking-widest mb-1">Authorization Target</p>
                      <p className="text-[11px] font-mono text-slate-400 italic">{game.requirement}</p>
                    </div>
                  ) : (
                    <div className="pt-5 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] group-hover:text-white transition-colors">Start Mission</span>
                      <span className="text-indigo-500 group-hover:translate-x-3 transition-transform text-xl">→</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <FooterComponent />

      {showRules && (
  <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0b1224]/90 backdrop-blur-xl">
    <div className="bg-[#0f172a] border border-white/10 p-10 rounded-3xl max-w-sm w-full shadow-2xl text-center relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
      
      <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">
        Game <span className="text-indigo-500">Rules</span>
      </h2>

      {/* NEW IQ & SKILLS SECTION */}
      <div className="mb-8 space-y-2">
        <p className="text-indigo-400 text-[11px] font-black uppercase tracking-widest leading-tight">
          This game helps improve your IQ.
        </p>
        <p className="text-slate-400 text-[10px] font-medium leading-relaxed">
          Boost your memory, focus, and thinking skills.
        </p>
      </div>
      
      <div className="space-y-3 mb-10">
        {[
          { label: "1 Task", detail: "10 Points" },
          { label: "Every 3 Tasks", detail: "1 Star" },
          { label: "Unlock", detail: "New Games" }
        ].map((rule, idx) => (
          <div key={idx} className="bg-white/5 p-4 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-indigo-500/30 transition-colors">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{rule.label}</span>
            <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tighter">{rule.detail}</p>
          </div>
        ))}
      </div>

      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-6">
        Earn points and stars to progress
      </p>

      <button 
        onClick={() => setShowRules(false)}
        className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] text-white shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
      >
        Let's Play
      </button>
    </div>
  </div>
)}
      <Outlet />
    </div>
  );
}