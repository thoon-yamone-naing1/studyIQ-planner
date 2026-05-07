import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { recordGameResult, getUserStatus } from "../../service/GameService";
import type { UserStatusDto } from "../../model/UserStatusDto";

const ALL_ICONS = ["⚡", "🧠", "🔥", "💎", "🌈", "🪐", "🛡️", "🧬", "🍎", "🛸", "👻", "👾"];

export default function MemoryMatchGame() {
  const [level, setLevel] = useState(1);
  const [showRules, setShowRules] = useState(true);
  const [cards, setCards] = useState<{ id: number; icon: string; isFlipped: boolean; isMatched: boolean }[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [gameState, setGameState] = useState<"IDLE" | "PEEK" | "PLAYING" | "GAMEOVER" | "WON">("IDLE");
  const [status, setStatus] = useState<UserStatusDto | null>(null);
  const [sessionPoints, setSessionPoints] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [comboCount, setComboCount] = useState(0);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; color: string } | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (userId) {
      getUserStatus(userId).then(res => setStatus(res.data));
    }
  }, []);

  const initGame = (currentLevel: number) => {
    const cardCount = currentLevel === 1 ? 4 : currentLevel === 2 ? 8 : 12;
    const peekDuration = currentLevel === 1 ? 1000 : currentLevel === 2 ? 2000 : 3000;
    
    const selectedIcons = ALL_ICONS.slice(0, cardCount);
    const deck = [...selectedIcons, ...selectedIcons]
      .sort(() => Math.random() - 0.5)
      .map((icon, index) => ({ id: index, icon, isFlipped: true, isMatched: false }));

    setCards(deck);
    setWrongAttempts(0);
    setComboCount(0);
    setGameState("PEEK");

    setTimeout(() => {
      setCards(prev => prev.map(c => ({ ...c, isFlipped: false })));
      setGameState("PLAYING");
    }, peekDuration);
  };

  const handleCardClick = (index: number) => {
    if (gameState !== "PLAYING" || flippedIndices.length === 2 || cards[index].isFlipped || cards[index].isMatched) return;

    const newCards = [...cards];
    newCards[index].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      
      if (cards[first].icon === cards[second].icon) {
        const nextCombo = comboCount + 1;
        let pointsToAdd = 5;
        let message = "+5 XP";

        if (nextCombo === 3) {
          pointsToAdd = 15;
          message = "TRIPLE COMBO +15 XP";
          setComboCount(0);
          setWrongAttempts(prev => Math.max(0, prev - 1));
        } else {
          setComboCount(nextCombo);
        }

        handlePoints(pointsToAdd, message, "text-emerald-400");
        newCards[first].isMatched = true;
        newCards[second].isMatched = true;
        setCards(newCards);
        setFlippedIndices([]);
        
        if (newCards.every(c => c.isMatched)) setGameState("WON");
      } else {
        setTimeout(() => {
          setComboCount(0);
          const newWrongCount = wrongAttempts + 1;
          setWrongAttempts(newWrongCount);
          handlePoints(-5, "-5 XP", "text-red-500");
          
          if (newWrongCount >= 3) {
            setGameState("GAMEOVER");
          } else {
            newCards[first].isFlipped = false;
            newCards[second].isFlipped = false;
            setCards(newCards);
          }
          setFlippedIndices([]);
        }, 600);
      }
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
    if (userId) recordGameResult(Number(userId), "MEMORY", pts, 0).catch(() => {});
  };

  const nextLevel = () => {
    const nextLvl = level + 1;
    setLevel(nextLvl);
    initGame(nextLvl);
  };

  return (
    <div className="min-h-screen bg-[#0b1224] flex flex-col items-center justify-center p-6 font-sans relative select-none overflow-hidden">
      
      {/* BACK BUTTON */}
      <button onClick={() => navigate(-1)} className="absolute top-8 left-8 w-12 h-12 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 border border-white/5 transition-all active:scale-90 z-[300]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>

      {/* TOP RIGHT HUD WITH INFO BUTTON */}
      <div className="absolute top-8 right-8 flex items-center gap-6 z-[300]">
        <div className="flex items-center gap-8 bg-white/[0.02] px-10 py-4 rounded-full border border-white/5 backdrop-blur-md">
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Game Pts</span>
            <span className="text-xl font-mono text-emerald-400 leading-none">{sessionPoints}</span>
          </div>
          <div className="h-8 w-[1px] bg-white/10" />
          <div className="text-right">
            <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest">Total XP</span>
            <span className="text-xl font-mono text-indigo-400 leading-none">{status?.totalPoints || 0}</span>
          </div>
        </div>

        <button 
          onClick={() => setShowRules(true)}
          className="w-12 h-12 flex items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-lg active:scale-95"
        >
          <span className="font-black text-lg italic">?</span>
        </button>
      </div>

      {/* RULE BOX (MISSION BRIEFING) */}
      {showRules && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="bg-white/5 border border-white/10 p-10 rounded-[3rem] max-w-lg w-full text-center shadow-2xl">
            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">Game Rules</h2>
            <h3 className="text-white text-3xl font-black mb-6 italic uppercase tracking-tighter">Memory Match Game</h3>
            
            <div className="space-y-4 text-left mb-10">
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs mt-1">01</div>
                <p className="text-slate-400 text-sm leading-relaxed">Memorize the cards during the <span className="text-indigo-400 font-bold">Peek Phase</span> (1-3 seconds depending on level).</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs mt-1">02</div>
                <p className="text-slate-400 text-sm leading-relaxed">Match 3 times in a row for a <span className="text-emerald-400 font-bold">Triple Combo</span> (+15 XP & recover 1 Hit).</p>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-6 h-6 rounded bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-xs mt-1">03</div>
                <p className="text-slate-400 text-sm leading-relaxed">3 wrong attempts will trigger <span className="text-red-500 font-bold">Game Over</span> and lose 5 XP per fail.</p>
              </div>
            </div>

            <button 
              onClick={() => setShowRules(false)}
              className="w-full bg-indigo-600 text-[#fefeff] font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-400 hover:text-white transition-all active:scale-95 shadow-lg shadow-white/5"
            >
              Let's Start
            </button>
          </div>
        </div>
      )}

      {floatingText && (
        <span key={floatingText.id} className={`fixed top-1/2 left-1/2 -translate-x-1/2 font-black text-center text-5xl z-[400] animate-float-center ${floatingText.color}`}>
          {floatingText.text}
        </span>
      )}

      <div className="mb-6 text-center">
        <span className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em]">Level 0{level}</span>
        <div className="flex gap-2 mt-2 justify-center">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`w-3 h-3 rounded-full border transition-all duration-300 ${i < (3 - wrongAttempts) ? "bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "border-white/10 bg-white/5"}`} />
          ))}
        </div>
        <div className="mt-2 h-1 w-24 bg-white/5 rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${(comboCount / 3) * 100}%` }} />
        </div>
      </div>

      <div className={`w-full max-w-5xl p-8 rounded-[3rem] border-2 transition-all duration-500 flex items-center justify-center relative
        ${gameState === "IDLE" ? "border-white/10 bg-white/5" : "border-indigo-500/20 bg-indigo-500/5"}
      `}>
        {gameState === "IDLE" ? (
          <button onClick={() => initGame(1)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase text-sm tracking-[0.2em] px-14 py-5 rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-95">
            Start Mission
          </button>
        ) : (
          <div className={`grid gap-4 w-full max-w-4xl ${level === 1 ? "grid-cols-4" : level === 2 ? "grid-cols-4" : "grid-cols-6"}`}>
            {cards.map((card, idx) => (
              <div key={card.id} onClick={() => handleCardClick(idx)} className={`h-28 rounded-2xl cursor-pointer transition-all duration-500 preserve-3d relative ${card.isFlipped || card.isMatched ? "rotate-y-180" : "hover:scale-105"}`}>
                <div className={`absolute inset-0 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center backface-hidden ${card.isFlipped || card.isMatched ? "opacity-0" : "opacity-100"}`}>
                  <span className="text-white/10 font-black text-lg italic">?</span>
                </div>
                <div className={`absolute inset-0 bg-indigo-500/20 border border-indigo-500/50 rounded-2xl flex items-center justify-center rotate-y-180 backface-hidden ${card.isFlipped || card.isMatched ? "opacity-100 shadow-[0_0_20px_rgba(99,102,241,0.2)]" : "opacity-0"}`}>
                  <span className="text-4xl">{card.icon}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {gameState === "GAMEOVER" && (
          <div className="absolute inset-0 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[3rem] z-50 animate-in fade-in">
            <h2 className="text-white font-black text-6xl italic mb-4">FAILED</h2>
            <button onClick={() => {setLevel(1); initGame(1);}} className="bg-white text-black font-black uppercase text-xs tracking-widest px-10 py-4 rounded-xl">Play Again</button>
          </div>
        )}

        {gameState === "WON" && (
          <div className="absolute inset-0 bg-indigo-950/90 backdrop-blur-md flex flex-col items-center justify-center rounded-[3rem] z-50 animate-in zoom-in">
            <h2 className="text-white font-black text-6xl italic mb-4">CLEARED</h2>
            <button onClick={level < 3 ? nextLevel : () => {setLevel(1); initGame(1);}} className="bg-indigo-500 text-white font-black uppercase text-xs tracking-widest px-10 py-4 rounded-xl">
              {level < 3 ? "Next Level" : "Restart"}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        @keyframes float-center {
          0% { transform: translate(-50%, 0); opacity: 1; }
          100% { transform: translate(-50%, -120px); opacity: 0; }
        }
        .animate-float-center { animation: float-center 1s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
      `}</style>
    </div>
  );
}