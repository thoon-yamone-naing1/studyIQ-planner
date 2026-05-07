import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

export default function SequenceGame() {
  const [showRules, setShowRules] = useState(true);
  const [gameState, setGameState] = useState<"IDLE" | "SHOWING" | "INPUT" | "RESULT">("IDLE");
  const [sequence, setSequence] = useState<number[]>([]);
  const [userInput, setUserInput] = useState<number[]>([]);
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [level, setLevel] = useState(1);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);
  const [activeButton, setActiveButton] = useState<number | null>(null);
  const [isBonusAwarded, setIsBonusAwarded] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId).then(res => setStatus(res.data));
    }
  }, []);

  const startNewLevel = (currentLevel: number) => {
    setUserInput([]);
    setGameState("SHOWING");
    
    // Level 1 starts with 3 numbers, increases by 1 each level
    const newSequence = Array.from({ length: currentLevel + 2 }, () => Math.floor(Math.random() * 9) + 1);
    setSequence(newSequence);
    playSequence(newSequence);
  };

  const playSequence = async (seq: number[]) => {
    for (let i = 0; i < seq.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setActiveButton(seq[i]);
      await new Promise(resolve => setTimeout(resolve, 400));
      setActiveButton(null);
    }
    setGameState("INPUT");
  };

  const handleNumberClick = (num: number) => {
    if (gameState !== "INPUT") return;

    const nextIndex = userInput.length;
    if (num === sequence[nextIndex]) {
      const newPath = [...userInput, num];
      setUserInput(newPath);

      if (newPath.length === sequence.length) {
        handlePoints(2, "+2 XP", "text-emerald-400");
        
        const nextLevel = level + 1;
        setLevel(nextLevel);

        if (nextLevel === 21 && !isBonusAwarded) {
          setTimeout(() => {
            handlePoints(15, "ELITE MEMORY BONUS +15 XP", "text-indigo-400");
            setIsBonusAwarded(true);
          }, 500);
        }

        setTimeout(() => startNewLevel(nextLevel), 1000);
      }
    } else {
      handlePoints(-15, "SYSTEM FAILURE -15 XP", "text-red-500");
      if (navigator.vibrate) navigator.vibrate(200);
      setGameState("RESULT");
    }
  };

  const handlePoints = (pts: number, text: string, color: string) => {
    setSessionPoints(prev => prev + pts);
    if (status) {
      setStatus({ ...status, totalPoints: Math.max(0, status.totalPoints + pts) });
    }
    setFloatingText({ id: Date.now(), text, color });
    setTimeout(() => setFloatingText(null), 1000);
    syncWithDatabase(pts);
  };

  const syncWithDatabase = async (pts: number) => {
    const userId = sessionStorage.getItem("userId");
    if (userId) recordGameResult(Number(userId), "SEQUENCE", pts, 0).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 font-sans relative select-none overflow-hidden">
      
      {/* BACK BUTTON */}
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      {/* HUD WITH INFO BUTTON */}
      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Progress</span>
            <span className="text-xl font-mono text-white leading-none">LVL {level}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Game Pts</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">{sessionPoints}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Total Pts</span>
            <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
          </div>
        </div>

        {/* INFO BUTTON ON RIGHT SIDE */}
        <button 
          onClick={() => setShowRules(true)} 
          className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg active:scale-95"
        >
          <span className="font-black text-lg italic">?</span>
        </button>
      </div>

      {/* RULE BOX */}
      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Sequence Training</h3>
            
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm leading-relaxed">Each completed sequence grants <span className="text-emerald-400 font-bold">+2 XP</span>.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm leading-relaxed"><span className="text-red-500 font-bold ">ZERO TOLERANCE :</span> Any error triggers immediate <span className="text-red-500 font-bold">Game Over</span> (-15 XP).</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm leading-relaxed">Reach <span className="text-amber-400 font-bold">Level 20</span> to secure a <span className="text-indigo-400 font-bold">+15 XP Bonus</span>.</p>
              </div>
            </div>

            <button onClick={() => { setShowRules(false); if(gameState === "IDLE") startNewLevel(1); }} className="w-full bg-indigo-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 transition-all active:scale-95 shadow-lg shadow-white/5">
              Let's Start
            </button>
          </div>
        </div>
      )}

      {/* GAME ARENA */}
      <div className={`w-full max-w-md p-10 rounded-[3.5rem] border-2 transition-all duration-700 flex flex-col items-center justify-center bg-white/5 border-white/10 shadow-[0_0_80px_rgba(255,255,255,0.02)]`}>
        {gameState === "RESULT" ? (
          <div className="text-center animate-in zoom-in duration-500">
            <h2 className="text-red-500 font-black text-xs uppercase tracking-[0.4em] mb-2">Game Over</h2>
            <div className="text-8xl font-black text-white italic mb-8 leading-none">
              {sessionPoints}<span className="text-indigo-500 text-2xl ml-2">XP</span>
            </div>
            <button onClick={() => { setLevel(1); setSessionPoints(0); setIsBonusAwarded(false); startNewLevel(1); }} className="bg-white text-black font-black uppercase text-xs tracking-widest px-12 py-5 rounded-2xl hover:scale-105 transition-all">
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 w-full">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <button
                key={num}
                onClick={() => handleNumberClick(num)}
                disabled={gameState === "SHOWING"}
                className={`h-24 rounded-2xl font-black text-2xl transition-all duration-300 border relative group
                  ${activeButton === num 
                    ? "bg-indigo-500 border-indigo-400 text-white scale-110 shadow-[0_0_40px_rgba(99,102,241,0.6)] z-10" 
                    : "bg-white/[0.03] border-white/10 text-white/20 hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-400 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"}`}
              >
                {num}
                <div className="absolute inset-0 bg-white/5 rounded-2xl opacity-0 group-active:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        )}
      </div>

      {floatingText && (
        <span key={floatingText.id} className={`fixed top-1/2 left-1/2 -translate-x-1/2 font-black text-center text-5xl z-[400] animate-float-center ${floatingText.color}`}>
          {floatingText.text}
        </span>
      )}

      <style>{`
        @keyframes float-center {
          0% { transform: translate(-50%, 0); opacity: 1; }
          100% { transform: translate(-50%, -150px); opacity: 0; }
        }
        .animate-float-center { animation: float-center 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </div>
  );
}