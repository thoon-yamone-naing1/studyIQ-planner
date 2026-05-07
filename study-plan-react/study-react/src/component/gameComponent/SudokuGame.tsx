import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

export default function SudokuGame() {
  const [level, setLevel] = useState(1);
  const [showRules, setShowRules] = useState(true);
  const [grid, setGrid] = useState<number[][]>([]);
  const [solution, setSolution] = useState<number[][]>([]);
  const [initial, setInitial] = useState<boolean[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [gameState, setGameState] = useState<"PLAYING" | "WON" | "GAMEOVER">("PLAYING");
  
  // HUD & Points States
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId).then(res => setStatus(res.data));
    }
    generateGame(1);
  }, []);

  const generateGame = (currentLevel: number) => {
    const base = [
      [1, 2, 3, 4, 5],
      [3, 4, 5, 1, 2],
      [5, 1, 2, 3, 4],
      [2, 3, 4, 5, 1],
      [4, 5, 1, 2, 3],
    ].sort(() => Math.random() - 0.5);

    setSolution(base);
    
    const revealChance = currentLevel === 1 ? 0.5 : currentLevel === 2 ? 0.35 : 0.2;
    const puzzle = base.map(row => row.map(val => (Math.random() < revealChance ? val : 0)));
    const isInitial = puzzle.map(row => row.map(val => val !== 0));
    
    setGrid(puzzle);
    setInitial(isInitial);
    setSelectedCell(null);
    setWrongAttempts(0);
    setGameState("PLAYING");
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell || gameState !== "PLAYING") return;
    const { r, c } = selectedCell;
    if (initial[r][c] || grid[r][c] === solution[r][c]) return;

    if (num === solution[r][c]) {
      const newGrid = [...grid];
      newGrid[r][c] = num;
      setGrid(newGrid);
      
      const movePts = 2 + (level * 2); 
      
      // Check if this was the final cell
      const isComplete = newGrid.every((row, ri) => row.every((cell, ci) => cell === solution[ri][ci]));

      if (isComplete) {
        setGameState("WON");
        // Trigger completion bonus (+10) and animation
        handlePoints(10, "CONGRATULATIONS! +10 XP", "text-yellow-400");
      } else {
        handlePoints(movePts, `+${movePts} XP`, "text-emerald-400");
      }
    } else if (num !== 0) {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      handlePoints(-2, "-2 XP", "text-red-500");

      if (nextWrong >= 3) {
        setGameState("GAMEOVER");
      }
    }
  };

  const handlePoints = (pts: number, text: string, color: string) => {
    setSessionPoints(prev => prev + pts);
    if (status) {
      setStatus({ ...status, totalPoints: Math.max(0, status.totalPoints + pts) });
    }
    // Show the animation (supports longer messages like "Congratulations")
    setFloatingText({ id: Date.now(), text, color });
    setTimeout(() => setFloatingText(null), 1500);
    syncWithDatabase(pts);
  };

  const syncWithDatabase = async (pts: number) => {
    const userId = sessionStorage.getItem("userId");
    if (userId) recordGameResult(Number(userId), "SUDOKU", pts, 0).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 relative overflow-hidden select-none">
      
      {/* BACK BUTTON */}
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Points</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">{sessionPoints}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Total XP</span>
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
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Sudoku Game</h3>
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm">Input the correct sequence. Correct digits grant <span className="text-emerald-400 font-bold">Progress XP</span>.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm">Rows and columns must align 1-5. Points increase per Level.</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm">3 Logic errors trigger <span className="text-red-500 font-bold">Grid Collapse</span> (Game Over).</p>
              </div>
            </div>
            <button onClick={() => setShowRules(false)} className="w-full bg-indigo-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 transition-all active:scale-95 shadow-lg shadow-white/5">
              Let's Start 
            </button>
          </div>
        </div>
      )}

      {/* FLOATING ANIMATION (Centred for long messages) */}
      {floatingText && (
        <span key={floatingText.id} className={`fixed top-1/2 left-1/2 -translate-x-1/2 font-black text-center text-4xl sm:text-5xl z-[400] animate-float-center pointer-events-none drop-shadow-2xl ${floatingText.color}`}>
          {floatingText.text}
        </span>
      )}

      {/* HUD LEVEL & LIVES */}
      <div className="mb-6 text-center">
        <span className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em]">Level 0{level} Protocol</span>
        <div className="flex gap-2 mt-4 justify-center">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`w-3 h-3 rounded-full border transition-all duration-300 ${i < (3 - wrongAttempts) ? "bg-red-500 border-red-500 shadow-[0_0_10px_#ef4444]" : "border-white/10 bg-white/5"}`} />
          ))}
        </div>
      </div>

      <div className="relative p-8 bg-white/5 rounded-[3rem] border border-white/10 shadow-2xl">
        <div className="grid grid-cols-5 gap-3 mb-8 bg-slate-900/50 p-4 rounded-[2rem] border border-white/5">
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => setSelectedCell({ r, c })}
                className={`w-14 h-14 rounded-2xl text-xl font-black transition-all border flex items-center justify-center
                  ${initial[r][c] ? "bg-white/5 text-slate-500 border-transparent cursor-default" : 
                    grid[r][c] === solution[r][c] ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 cursor-default" :
                    selectedCell?.r === r && selectedCell?.c === c 
                    ? "bg-indigo-600 text-white border-indigo-400 scale-105 shadow-[0_0_20px_rgba(99,102,241,0.4)]" 
                    : "bg-slate-900 text-indigo-300 border-white/5 hover:border-indigo-500/30"}
                `}
              >
                {cell !== 0 ? cell : ""}
              </button>
            ))
          )}
        </div>

        <div className="flex gap-2 justify-center">
          {[1, 2, 3, 4, 5].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberInput(num)}
              className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-black hover:bg-indigo-500 hover:text-white transition-all active:scale-90"
            >
              {num}
            </button>
          ))}
        </div>

        {/* WON OVERLAY */}
        {gameState === "WON" && (
          <div className="absolute inset-0 bg-indigo-950/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[3rem] z-50 animate-in zoom-in">
            <h2 className="text-white font-black text-5xl italic mb-6 tracking-tighter">LEVEL CLEARED</h2>
            <button onClick={() => {setLevel(l => l + 1); generateGame(level + 1);}} className="bg-indigo-500 text-white font-black uppercase text-xs tracking-widest px-12 py-5 rounded-2xl shadow-xl hover:bg-indigo-400 transition-colors">
              Go to Next level
            </button>
          </div>
        )}

        {/* GAMEOVER OVERLAY */}
        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[3rem] z-50 animate-in fade-in">
            <h2 className="text-white font-black text-5xl italic mb-6 uppercase tracking-tighter">Grid Failed</h2>
            <button onClick={() => {setLevel(1); generateGame(1);}} className="bg-white text-black font-black uppercase text-xs tracking-widest px-12 py-5 rounded-2xl shadow-xl hover:bg-slate-200 transition-colors">
              Restart Game
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes float-center {
          0% { transform: translate(-50%, 0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translate(-50%, -150px); opacity: 0; }
        }
        .animate-float-center { animation: float-center 1.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </div>
  );
}