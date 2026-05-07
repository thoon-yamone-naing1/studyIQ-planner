import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

const COLORS = [
  { name: "RED", value: "text-red-500", hex: "#ef4444" },
  { name: "BLUE", value: "text-blue-500", hex: "#3b82f6" },
  { name: "GREEN", value: "text-emerald-500", hex: "#10b981" },
  { name: "YELLOW", value: "text-yellow-400", hex: "#facc15" },
  { name: "PINK", value: "text-pink-500", hex: "#ec4899" },
  { name: "PURPLE", value: "text-purple-500", hex: "#a855f7" },
];

export default function StroopTestGame() {
  const [showRules, setShowRules] = useState(true);
  const [gameState, setGameState] = useState<"IDLE" | "PLAYING" | "RESULT">("IDLE");
  const [currentTask, setCurrentTask] = useState({ text: "", color: "" });
  const [options, setOptions] = useState<typeof COLORS>([]);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);
  const [timer, setTimer] = useState(30);
  const [isTimeSurgeUsed, setIsTimeSurgeUsed] = useState(false);
  
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId).then(res => setStatus(res.data));
    }
  }, []);

  const generateTask = () => {
    const randomText = COLORS[Math.floor(Math.random() * COLORS.length)];
    const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setCurrentTask({ text: randomText.name, color: randomColor.value });
    setOptions([...COLORS].sort(() => Math.random() - 0.5));
  };

  const startGame = () => {
    setSessionPoints(0);
    setCorrectCount(0);
    setTimer(30);
    setIsTimeSurgeUsed(false);
    setGameState("PLAYING");
    generateTask();
    
    if (timerInterval.current) clearInterval(timerInterval.current);
    timerInterval.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endGame = () => {
    if (timerInterval.current) clearInterval(timerInterval.current);
    setGameState("RESULT");
  };

  const handleAnswer = (selectedColorValue: string) => {
    if (gameState !== "PLAYING") return;

    if (selectedColorValue === currentTask.color) {
      const newCorrectCount = correctCount + 1;
      setCorrectCount(newCorrectCount);
      handlePoints(2, "+2 XP", "text-emerald-400");
      
      if (newCorrectCount === 20 && !isTimeSurgeUsed) {
        setTimer(prev => prev + 15);
        setIsTimeSurgeUsed(true);
        setFloatingText({ id: Date.now() + 1, text: "TIME SURGE +15s", color: "text-amber-400" });
      }
      
      generateTask();
    } else {
      handlePoints(-15, "GAME OVER -15 XP", "text-red-500");
      if (navigator.vibrate) navigator.vibrate(200);
      endGame();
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
    if (userId) recordGameResult(Number(userId), "STROOP", pts, 0).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 font-sans relative select-none overflow-hidden">
      
      {/* HUD & BACK BUTTON */}
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Time</span>
            <span className={`text-xl font-mono leading-none ${timer < 10 ? "text-red-500 animate-pulse" : "text-white"}`}>{timer}s</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Hits</span>
            <span className="text-xl font-mono text-amber-400 leading-none">{correctCount}/20</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Points</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">{sessionPoints}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          {/* ADDED TOTAL POINTS HERE */}
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Total Pts</span>
            <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
          </div>
        </div>
        <button onClick={() => setShowRules(true)} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all">
          <span className="font-black text-lg italic">?</span>
        </button>
      </div>

      {/* RULE BOX */}
      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Stroop Test</h3>
            
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm leading-relaxed">Correct matches grant <span className="text-emerald-400 font-bold">+2 XP</span>.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm leading-relaxed"><span className="text-red-500 font-bold ">ZERO TOLERANCE :</span> Any wrong click results in an immediate <span className="text-red-500 font-bold">Game Over</span> and -15 XP.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm leading-relaxed">Reach <span className="text-amber-400 font-bold">20 Correct Tests</span> within the initial 30s to trigger a <span className="text-indigo-400 font-bold">+15s Time Surge</span>.</p>
              </div>
            </div>

            <button onClick={() => setShowRules(false)} className="w-full bg-indigo-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 transition-all active:scale-95">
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

      {/* GAME ARENA */}
      <div className={`w-full max-w-4xl min-h-[450px] p-12 rounded-[3.5rem] border-2 transition-all duration-700 flex flex-col items-center justify-center relative
        ${gameState === "PLAYING" ? "border-indigo-500/20 bg-indigo-500/5 shadow-[0_0_80px_rgba(99,102,241,0.05)]" : "border-white/10 bg-white/5"}
      `}>
        {gameState === "IDLE" && (
          <button onClick={startGame} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-sm tracking-[0.2em] px-16 py-6 rounded-2xl transition-all shadow-xl shadow-indigo-600/20">
            Launch Test
          </button>
        )}

        {gameState === "PLAYING" && (
          <div className="text-center w-full animate-in fade-in zoom-in duration-300">
            <h1 className={`text-9xl font-black italic tracking-tighter mb-16 ${currentTask.color}`}>
              {currentTask.text}
            </h1>
            <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
              {options.map((opt) => (
                <button
                  key={opt.name}
                  onClick={() => handleAnswer(opt.value)}
                  className="bg-white/[0.03] border border-white/10 hover:border-white/30 hover:bg-white/[0.08] text-white font-black uppercase text-xs tracking-widest py-6 rounded-2xl transition-all active:scale-95"
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {gameState === "RESULT" && (
          <div className="text-center animate-in zoom-in duration-500">
            <h2 className="text-red-500 font-black text-xs uppercase tracking-[0.4em] mb-2">Sequence Terminated</h2>
            <div className="text-8xl font-black text-white italic mb-8 leading-none">
              {sessionPoints}<span className="text-indigo-500 text-2xl ml-2">XP</span>
            </div>
            <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-10">Tests Cleared: {correctCount}</div>
            <button onClick={startGame} className="bg-white text-black font-black uppercase text-xs tracking-widest px-12 py-5 rounded-2xl hover:scale-105 transition-all">
              Try Again
            </button>
          </div>
        )}
      </div>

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