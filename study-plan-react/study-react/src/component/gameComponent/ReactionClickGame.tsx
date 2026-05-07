import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

export default function ReactionClickGame() {
  const [gameState, setGameState] = useState<"IDLE" | "WAITING" | "ACTIVE" | "RESULT" | "ERROR" | "GAMEOVER">("IDLE");
  const [showRules, setShowRules] = useState(true); 
  const [startTime, setStartTime] = useState(0);
  const [result, setResult] = useState({ ms: 0, points: 0 });
  const [best, setBest] = useState<number | null>(null); 
  const [previousMs, setPreviousMs] = useState<number | null>(null); 
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [sessionGamePoints, setSessionGamePoints] = useState(0);
  const [sessionStars, setSessionStars] = useState(0); // Track stars in current session
  
  const [improvementStreak, setImprovementStreak] = useState(0); 
  const [failCount, setFailCount] = useState(0); 
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId)
        .then((response) => setStatus(response.data))
        .catch((err) => console.error("Vault uplink failed", err));
    }
    return () => { if(timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const playSound = (type: "start" | "click" | "error" | "star") => {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.play().catch(() => {});
  };

  const startTest = () => {
    setGameState("WAITING");
    const delay = Math.floor(Math.random() * 3000) + 2000;
    timerRef.current = setTimeout(() => {
      setGameState("ACTIVE");
      setStartTime(Date.now());
      playSound("start");
    }, delay);
  };

  const handleTrigger = () => {
    if (gameState === "WAITING") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setImprovementStreak(0);
      setFailCount(0);
      const penalty = -15; 
      setResult({ ms: 0, points: penalty });
      setGameState("ERROR");
      playSound("error");
      handlePoints(penalty, 0, "-15 XP", "text-red-500");
      setTimeout(() => setGameState("IDLE"), 1500);
      return;
    }

    if (gameState === "ACTIVE") {
      const currentMs = Date.now() - startTime;
      let earnedPoints = 0;
      let earnedStars = 0;
      let message = "+0 XP";
      let color = "text-slate-500";
      let currentFailCount = failCount;

      if (previousMs === null) {
        earnedPoints = 2;
        message = "+2 XP";
        color = "text-emerald-400";
        setImprovementStreak(1);
        setFailCount(0);
      } 
      else if (currentMs < previousMs) {
        const nextStreak = improvementStreak + 1;
        earnedPoints = nextStreak * 2; 
        message = `+${earnedPoints} XP`;
        color = "text-emerald-400";
        setImprovementStreak(nextStreak);
        setFailCount(0); 
        currentFailCount = 0;

        // Reward a Star and extra XP for beating the All-Time Best
        if (best && currentMs < best) {
          earnedPoints += 10;
          earnedStars = 1;
          message = `NEW RECORD! +1 STAR`;
          color = "text-yellow-400";
          setBest(currentMs);
          playSound("star");
        }
      } 
      else {
        earnedPoints = 0;
        message = "+0 XP";
        color = "text-red-400";
        currentFailCount += 1;
        setFailCount(currentFailCount);
        setImprovementStreak(0);
      }

      if (!best || currentMs < best) setBest(currentMs);

      if (currentFailCount >= 3) {
        setGameState("GAMEOVER");
        playSound("error");
      } else {
        setResult({ ms: currentMs, points: earnedPoints });
        setPreviousMs(currentMs);
        setGameState("RESULT");
        playSound("click");
        if (earnedPoints > 0 || earnedStars > 0) handlePoints(earnedPoints, earnedStars, message, color);
      }

      if (navigator.vibrate) navigator.vibrate(50);
    }
  };

  const handlePoints = (pts: number, stars: number, text: string, color: string) => {
    setSessionGamePoints(prev => prev + pts);
    setSessionStars(prev => prev + stars);
    
    if (status) {
      setStatus({ 
        ...status, 
        totalPoints: Math.max(0, status.totalPoints + pts),
        totalStars: (status.totalStars || 0) + stars
      });
    }
    setFloatingText({ id: Date.now(), text, color });
    setTimeout(() => setFloatingText(null), 1000);
    syncWithDatabase(pts, stars);
  };

  const syncWithDatabase = async (pts: number, stars: number) => {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return;
    try {
      await recordGameResult(Number(userId), "REACTION", pts, stars);
    } catch (err) {
      console.error("Link Failure:", err);
    }
  };

  const resetSession = () => {
    setPreviousMs(null);
    setImprovementStreak(0);
    setFailCount(0);
    setSessionGamePoints(0);
    setSessionStars(0);
    setGameState("IDLE");
  }

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 font-sans relative select-none">
      
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all active:scale-90 z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      {/* UPDATED HUD */}
      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Game Pts</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">{sessionGamePoints}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Total XP</span>
            <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Stars</span>
            <span className="text-xl font-mono text-yellow-400 leading-none">{status?.totalStars || 0}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Best Speed</span>
            <span className="text-xl font-mono text-amber-400 leading-none">{best ? `${best}ms` : "--"}</span>
          </div>
        </div>
        <button onClick={() => setShowRules(true)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-black italic">?</button>
      </div>

      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Reaction Click</h3>
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm">Beat your <span className="text-indigo-400 font-bold">Previous Speed</span> to earn scaling XP (+2, +4, +6...).</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm">Beat your <span className="text-amber-400 font-bold">Personal Best</span> for <span className="text-yellow-400 font-bold">+1 Star</span> and bonus XP.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm">Failing to improve for <span className="text-red-500 font-bold">3 rounds</span> results in Game Over.</p>
              </div>
            </div>
            <button onClick={() => setShowRules(false)} className="w-full bg-indigo-600 text-white font-black uppercase text-xs py-5 rounded-2xl hover:bg-indigo-400 transition-all">Let's Start</button>
          </div>
        </div>
      )}

      {floatingText && (
        <span key={floatingText.id} className={`fixed top-1/2 left-1/2 -translate-x-1/2 font-black text-center text-5xl z-[400] animate-float-center ${floatingText.color}`}>
          {floatingText.text}
        </span>
      )}

      <div
        onClick={handleTrigger}
        className={`w-full max-w-4xl h-[420px] rounded-[3rem] border-2 transition-all duration-300 flex flex-col items-center justify-center relative overflow-hidden
          ${gameState === "IDLE" ? "border-white/10 bg-white/5 cursor-pointer" : ""}
          ${gameState === "WAITING" ? "border-yellow-500/20 bg-yellow-500/5 cursor-wait" : ""}
          ${gameState === "ACTIVE" ? "border-emerald-500 bg-emerald-500/20 shadow-[0_0_80px_rgba(16,185,129,0.2)]" : ""}
          ${gameState === "RESULT" ? "border-indigo-500/30 bg-indigo-500/10" : ""}
          ${gameState === "ERROR" || gameState === "GAMEOVER" ? "border-red-500 bg-red-500/20 animate-shake" : ""}
        `}
      >
        {gameState === "IDLE" && (
            <button onClick={(e) => { e.stopPropagation(); startTest(); }} className="bg-indigo-600 text-white font-black uppercase text-sm px-14 py-5 rounded-2xl">Start Game</button>
        )}

        {gameState === "WAITING" && (
          <div className="flex flex-col items-center gap-4">
             <div className="w-12 h-12 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin" />
             <span className="text-yellow-500 font-black text-xl uppercase tracking-[0.4em]">Waiting ...</span>
          </div>
        )}

        {gameState === "ACTIVE" && <span className="text-white font-black text-9xl italic animate-pulse">NOW!</span>}

        {gameState === "RESULT" && (
          <div className="flex w-full max-w-3xl items-center justify-between px-16">
            <div className="text-left">
              <p className="text-slate-500 text-[10px] font-black uppercase mb-2">Speed</p>
              <div className="text-8xl font-black text-white tabular-nums">{result.ms}<span className="text-indigo-500 text-2xl">ms</span></div>
              <button onClick={(e) => { e.stopPropagation(); startTest(); }} className="mt-8 bg-white/10 text-white text-[10px] font-black uppercase px-8 py-3 rounded-xl">Next Round</button>
            </div>
            <div className="bg-white/5 border border-white/10 p-10 rounded-[2rem] text-center min-w-[180px]">
              <p className="text-slate-500 text-[9px] font-black uppercase mb-1">Mistakes</p>
              <div className="text-6xl font-black text-white italic">{failCount}<span className="text-red-500 text-xl">/3</span></div>
            </div>
          </div>
        )}

        {gameState === "GAMEOVER" && (
           <div className="flex flex-col items-center">
             <span className="text-white font-black text-7xl italic mb-4">Game Over</span>
             <p className="text-red-500 font-bold uppercase tracking-widest mb-8 text-xs italic">Failed to maintain speed</p>
             <button onClick={resetSession} className="bg-white text-black font-black uppercase text-xs px-12 py-4 rounded-xl">Restart</button>
           </div>
        )}
      </div>

      <style>{`
        @keyframes float-center { 0% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -120px); opacity: 0; } }
        .animate-float-center { animation: float-center 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-shake { animation: shake 0.4s both; }
        @keyframes shake { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }
      `}</style>
    </div>
  );
}