import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

interface GameItem {
  id: number;
  x: number;
  initialX: number; 
  y: number;
  speed: number;
  type: "COIN" | "BOMB" | "TIME" | "STAR";
}

export default function CatchingMoneyGame() {
  const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "GAMEOVER">("IDLE");
  const [score, setScore] = useState(0);
  const [starsCollected, setStarsCollected] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [collectorPos, setCollectorPos] = useState(50);
  const [items, setItems] = useState<GameItem[]>([]);
  const [bestScore, setBestScore] = useState(0);
  const [shake, setShake] = useState(false);
  const [showRules, setShowRules] = useState(false);
  
  // Persistence state
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [popups, setPopups] = useState<{ id: number; text: string; x: number; color: string; isStar?: boolean }[]>([]);
  
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>();
  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId).then(res => setStatus(res.data));
    }
  }, []);

  const playSound = (type: "coin" | "bomb" | "star" | "clock") => {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== "PLAYING" || !gameContainerRef.current) return;
    const rect = gameContainerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const relativeX = ((clientX - rect.left) / rect.width) * 100;
    setCollectorPos(Math.max(5, Math.min(95, relativeX)));
  };

  const spawnPopup = (text: string, x: number, color: string, isStar: boolean = false) => {
    const id = Date.now();
    setPopups(prev => [...prev, { id, text, x, color, isStar }]);
    setTimeout(() => {
      setPopups(prev => prev.filter(p => p.id !== id));
    }, 1500);
  };

  const syncWithDatabase = async (pts: number, stars: number) => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      recordGameResult(Number(userId), "CATCHING", pts, stars).catch(() => {});
    }
  };

  const startGame = () => {
    setScore(0);
    setStarsCollected(0);
    setTimeLeft(30);
    setItems([]);
    setGameState("PLAYING");
    setShowRules(false);
  };

  useEffect(() => {
    if (gameState !== "PLAYING") return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameState("GAMEOVER");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState]);

  useEffect(() => {
    if (gameState !== "PLAYING") return;

    const update = () => {
      setItems((prevItems) => {
        const newItems = [...prevItems];
        
        if (Math.random() < 0.045) {
          const rand = Math.random();
          let type: "COIN" | "BOMB" | "TIME" | "STAR" = "COIN";
          
          if (rand < 0.15) type = "BOMB";
          else if (timeLeft <= 15 && rand < 0.18) type = "TIME"; 
          else if (rand > 0.997) type = "STAR";

          const startX = Math.random() * 80 + 10;
          newItems.push({
            id: Date.now() + Math.random(),
            x: startX,
            initialX: startX,
            y: -10,
            // TIME now moves at the slower speed to allow for horizontal weaving
            speed: (type === "STAR" || type === "TIME") ? 0.45 : Math.random() * 0.7 + 0.6,
            type: type,
          });
        }

        return newItems.filter((item) => {
          item.y += item.speed;

          // TIME now also uses the sine wave horizontal movement logic
          if (item.type === "STAR" || item.type === "TIME") {
            item.x = item.initialX + Math.sin(item.y / 10) * 25;
          }

          const isCaught = item.y > 85 && item.y < 92 && Math.abs(item.x - collectorPos) < 10;
          
          if (isCaught) {
            let ptsDelta = 0;
            let starsDelta = 0;

            if (item.type === "COIN") {
              ptsDelta = 2;
              setScore(s => s + 2);
              spawnPopup("+2", item.x, "text-emerald-400");
              playSound("coin");
            }
            if (item.type === "BOMB") {
              playSound("bomb");
              triggerShake();
              setGameState("GAMEOVER"); 
            }
            if (item.type === "TIME") {
              setTimeLeft(t => t + 15);
              spawnPopup("+15s", item.x, "text-amber-400");
              playSound("clock");
            }
            if (item.type === "STAR") {
              ptsDelta = 50;
              starsDelta = 1;
              setScore(s => s + 50);
              setStarsCollected(prev => prev + 1);
              spawnPopup("STAR CAPTURED!", 50, "text-yellow-400", true);
              playSound("star");
            }

            if (ptsDelta > 0 || starsDelta > 0) {
              if (status) {
                setStatus({ 
                  ...status, 
                  totalPoints: status.totalPoints + ptsDelta,
                  totalStars: (status.totalStars || 0) + starsDelta 
                });
              }
              syncWithDatabase(ptsDelta, starsDelta);
            }

            return false;
          }
          return item.y <= 100;
        });
      });
      requestRef.current = requestAnimationFrame(update);
    };

    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameState, collectorPos, timeLeft, status]);

  useEffect(() => {
    if (score > bestScore) setBestScore(score);
  }, [score]);

  return (
    <div className={`min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 select-none overflow-hidden font-sans relative ${shake ? 'animate-shake' : ''}`}>
      
      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Money Capture</h3>
            
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm leading-relaxed">Catch <span className="text-emerald-400 font-bold">Gold Coins</span> for +2 XP.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm leading-relaxed">Collect <span className="text-amber-400 font-bold">Clocks (+15s)</span> for emergency time.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm leading-relaxed"><span className="text-red-500 font-bold">Instant Death:</span> Contact with a Bomb fails the mission.</p>
              </div>
            </div>

            <button onClick={() => setShowRules(false)} className="w-full bg-indigo-600 text-[#fefeff] font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 transition-all active:scale-95">
              Let's Start
            </button>
          </div>
        </div>
      )}

      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 border border-white/5 text-white active:scale-90 z-50">
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      {/* TOP HUD */}
      <div className="absolute top-8 right-8 flex items-center gap-6 z-50">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md shadow-2xl">
          <div className="text-right">
              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Session XP</span>
              <span className="text-xl font-mono text-emerald-400 leading-none">{score}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Total XP</span>
              <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Stars</span>
              <span className="text-xl font-mono text-yellow-400 leading-none">{status?.totalStars || 0}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
              <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Time</span>
              <span className={`text-xl font-mono leading-none ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-amber-400'}`}>
                  {timeLeft}s
              </span>
          </div>
        </div>

        <button onClick={() => setShowRules(true)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg active:scale-95">
          <span className="font-black text-lg italic">?</span>
        </button>
      </div>

      <div ref={gameContainerRef} onMouseMove={handleMouseMove} onTouchMove={handleMouseMove} className={`relative w-full max-w-4xl h-[640px] bg-white/[0.02] border-2 border-white/10 rounded-[3rem] overflow-hidden backdrop-blur-sm ${timeLeft <= 10 ? 'border-red-500/50 shadow-[inset_0_0_50px_rgba(239,68,68,0.2)]' : ''}`}>
        {popups.map(p => (
          <div key={p.id} className={`absolute pointer-events-none font-black italic transition-all animate-float-up z-[60] ${p.isStar ? 'w-full text-center text-4xl top-1/2 left-0 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'text-xl'} ${p.color}`} style={!p.isStar ? { left: `${p.x}%`, top: '80%' } : {}}>
            {p.text}
          </div>
        ))}

        {gameState === "IDLE" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b1224]/60 backdrop-blur-md z-40 text-center">
            <h1 className="text-white text-5xl font-black italic mb-2 tracking-tighter uppercase">Money Capture</h1>
            <p className="text-indigo-400 text-xs uppercase tracking-[0.3em] mb-12">One Bomb = Termination</p>
            <button onClick={startGame} className="bg-indigo-600 text-white font-black uppercase text-sm px-16 py-5 rounded-2xl shadow-xl hover:bg-indigo-500 transition-all">Let's Start Game</button>
          </div>
        )}

        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/40 backdrop-blur-xl z-40 text-center">
            <span className="text-white font-black text-6xl italic mb-4 uppercase drop-shadow-lg">Mission Failed</span>
            <div className="bg-white/5 p-8 rounded-3xl border border-white/10 mb-8 min-w-[200px]">
                <p className="text-6xl font-mono text-emerald-400">{score}</p>
                <p className="text-[10px] text-slate-400 uppercase mt-2 font-bold tracking-widest">Score Captured</p>
            </div>
            <button onClick={startGame} className="bg-white text-black font-black uppercase text-xs px-12 py-4 rounded-xl hover:bg-emerald-400 transition-all">Try Again</button>
          </div>
        )}

        {items.map(item => (
          <div key={item.id} className={`absolute w-10 h-10 rounded-full flex items-center justify-center border shadow-lg transition-transform ${item.type === "COIN" ? "bg-gradient-to-br from-yellow-300 to-amber-600 border-white/20" : ""} ${item.type === "BOMB" ? "bg-zinc-900 border-red-500 animate-pulse scale-110" : ""} ${item.type === "TIME" ? "bg-indigo-600 border-indigo-400 shadow-indigo-500/40 animate-bounce" : ""} ${item.type === "STAR" ? "bg-white border-yellow-300 shadow-[0_0_30px_#fff] scale-125 star-trail" : ""}`} style={{ left: `${item.x}%`, top: `${item.y}%` }}>
            {item.type === "COIN" && <span className="text-white font-black text-[10px]">XP</span>}
            {item.type === "BOMB" && <span className="text-red-500 font-black text-lg">!</span>}
            {item.type === "TIME" && <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>}
            {item.type === "STAR" && <svg width="20" height="20" viewBox="0 0 24 24" fill="#fbbf24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}
          </div>
        ))}

        <div className="absolute bottom-10 w-28 h-4 rounded-full bg-gradient-to-r from-indigo-500 via-white/50 to-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.5)] border border-white/30" style={{ left: `${collectorPos}%`, transform: 'translateX(-50%)' }} />
      </div>

      <style>{`
        @keyframes float-up { 0% { transform: translateY(0); opacity: 1; scale: 1; } 100% { transform: translateY(-120px); opacity: 0; scale: 1.2; } }
        @keyframes shake { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(5px, 5px); } 50% { transform: translate(-5px, -5px); } 75% { transform: translate(5px, -5px); } }
        .animate-float-up { animation: float-up 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-shake { animation: shake 0.1s ease-in-out infinite; }
        .star-trail::after { content: ''; position: absolute; inset: -10px; background: radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%); filter: blur(5px); z-index: -1; }
      `}</style>
    </div>
  );
}