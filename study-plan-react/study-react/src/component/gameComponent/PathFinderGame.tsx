import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

export default function PathFinderGame() {
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [showRules, setShowRules] = useState(true);
  const [gridSize] = useState(5);
  const [targetPath, setTargetPath] = useState<number[]>([]);
  const [userPath, setUserPath] = useState<number[]>([]);
  const [currentlyActive, setCurrentlyActive] = useState<number | null>(null);
  const [gameState, setGameState] = useState<"IDLE" | "SHOWING" | "PLAYING" | "GAMEOVER">("IDLE");
  const [level, setLevel] = useState(1);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [sessionStars, setSessionStars] = useState(0);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);
  
  const navigate = useNavigate();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) getUserStatus(userId).then(res => setStatus(res.data));
    return () => { if(timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const playSound = (type: "start" | "click" | "error" | "star") => {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.play().catch(() => {});
  };

  const initGame = (lvl: number) => {
    setGameState("IDLE");
    const newPath: number[] = [];
    const length = 3 + Math.floor(lvl / 2);
    
    while (newPath.length < length) {
      const randomNode = Math.floor(Math.random() * (gridSize * gridSize));
      if (newPath[newPath.length - 1] !== randomNode) {
        newPath.push(randomNode);
      }
    }
    
    setTargetPath(newPath);
    setUserPath([]);
    setGameState("SHOWING");

    newPath.forEach((nodeValue, index) => {
      setTimeout(() => {
        setCurrentlyActive(nodeValue);
        setTimeout(() => {
          setCurrentlyActive(null);
          if (index === newPath.length - 1) {
            setTimeout(() => setGameState("PLAYING"), 400);
          }
        }, 500);
      }, index * 800);
    });
  };

  const handleNodeClick = (index: number) => {
    if (gameState !== "PLAYING") return;

    const expectedNode = targetPath[userPath.length];
    
    if (index === expectedNode) {
      const newUserPath = [...userPath, index];
      setUserPath(newUserPath);
      playSound("click");

      if (newUserPath.length === targetPath.length) {
        handleWin();
      }
    } else {
      setGameState("GAMEOVER");
      playSound("error");
    }
  };

  const handleWin = () => {
    const pointsGained = level * 2;
    let starsGained = 0;

    // Trigger floating animation for the XP gain upon level completion
    setFloatingText({ id: Date.now(), text: `+${pointsGained} XP`, color: "text-emerald-400" });
    setTimeout(() => setFloatingText(null), 1000);

    if (level === 5 || level === 10 || level === 15 || level === 20) {
      starsGained = 1;
      playSound("star");
      // Optional: Add star milestone text after a small delay so it doesn't overlap perfectly
      setTimeout(() => {
        setFloatingText({ id: Date.now() + 1, text: "MILESTONE! +1 STAR", color: "text-yellow-400" });
      }, 500);
    }

    setSessionPoints(prev => prev + pointsGained);
    setSessionStars(prev => prev + starsGained);
    syncScore(pointsGained, starsGained);
    
    setTimeout(() => {
      if (level >= 20) {
          navigate(-1);
      } else {
          setLevel(prev => prev + 1);
          initGame(level + 1);
      }
    }, 1000);
  };

  const syncScore = (pts: number, stars: number) => {
    const userId = sessionStorage.getItem("userId");
    if (userId && status) {
        setStatus({
          ...status, 
          totalPoints: status.totalPoints + pts,
          totalStars: (status.totalStars || 0) + stars
        });
        recordGameResult(Number(userId), "PATH", pts, stars).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 relative overflow-hidden select-none">
      
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all active:scale-90 z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md shadow-xl">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Game Pts</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">+{level * 2}</span>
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
        </div>
        <button onClick={() => setShowRules(true)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg font-black italic">?</button>
      </div>

      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Path Finder</h3>
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm leading-relaxed">Watch the sequence carefully. Nodes will light up in order.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm leading-relaxed">Once the sequence ends, click the nodes in the <span className="text-indigo-400 font-bold">exact same order</span>.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-yellow-500/20 flex items-center justify-center text-yellow-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm leading-relaxed">Reach milestones (Lvl 5, 10...) to earn <span className="text-yellow-400 font-bold">Stars</span> and bonus XP.</p>
              </div>
            </div>
            <button 
              onClick={() => { setShowRules(false); initGame(level); }}
              className="w-full bg-indigo-600 text-[#fefeff] font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 hover:text-white transition-all active:scale-95 shadow-lg"
            >
              Let's Play 
            </button>
          </div>
        </div>
      )}

      {floatingText && (
        <span key={floatingText.id} className={`fixed top-1/2 left-1/2 -translate-x-1/2 font-black text-center text-5xl z-[400] animate-float-center ${floatingText.color}`}>
          {floatingText.text}
        </span>
      )}

      <div className="relative p-8 bg-white/[0.02] border border-white/10 rounded-[4rem] backdrop-blur-3xl shadow-2xl">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}>
          {Array.from({ length: gridSize * gridSize }).map((_, i) => {
            const isActive = currentlyActive === i;
            const isCorrectPath = userPath.includes(i);

            return (
              <button
                key={i}
                onClick={() => handleNodeClick(i)}
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border transition-all duration-300 
                  ${isActive 
                    ? "bg-cyan-400 border-cyan-300 shadow-[0_0_40px_rgba(255,255,255,0.9)] scale-110 z-20" 
                    : "bg-white/5 border-white/5"}
                  ${isCorrectPath 
                    ? "bg-gradient-to-br from-cyan-400 to-indigo-600 border-cyan-300 shadow-[0_0_25px_rgba(34,211,238,0.6)] z-10" 
                    : ""}
                  ${gameState === "PLAYING" && !isCorrectPath ? "hover:bg-white/10 hover:border-white/20 active:scale-95 cursor-pointer" : "cursor-default"}
                `}
              />
            );
          })}
        </div>

        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[4rem] z-50 animate-in zoom-in duration-300">
            <h2 className="text-white font-black text-6xl italic mb-8">FAILED</h2>
            <button onClick={() => { setLevel(1); setSessionPoints(0); setSessionStars(0); initGame(1); }} className="bg-white text-black font-black uppercase text-xs tracking-widest px-12 py-5 rounded-2xl hover:bg-red-500 hover:text-white transition-all">Retry</button>
          </div>
        )}
      </div>

      <div className="mt-10 opacity-30 text-white text-[10px] font-black uppercase tracking-[0.5em]">
          Leveling Protocol Active
      </div>

      <style>{`
        @keyframes float-center { 0% { transform: translate(-50%, 0); opacity: 1; } 100% { transform: translate(-50%, -120px); opacity: 0; } }
        .animate-float-center { animation: float-center 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </div>
  );
}