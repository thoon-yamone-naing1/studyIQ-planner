import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import NavbarComponent from "./NavbarComponent";
import SidebarComponent from "./SidebarComponent";
import { getUserProfile } from "../service/UserService"; 
import type { UserDto } from "../model/UserDto";

export default function MainComponent() {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState<UserDto | null>(null);
  
  // States for Unlock Logic
  const [lastStatus, setLastStatus] = useState<any>(null);
  const [unlockedGameName, setUnlockedGameName] = useState<string | null>(null);

  const fetchUserProfile = () => {
    const loggedInUserId = sessionStorage.getItem("userId");
    if (loggedInUserId) {
      getUserProfile(Number(loggedInUserId))
        .then((response) => {
          setUser(response.data);
        })
        .catch((error) => {
          console.error("Vault Synchronization Error:", error);
        });
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Detect Game Unlock progression
  useEffect(() => {
    if (user?.status) {
      // Logic fix: Only compare if we have a baseline (prevents popups on initial load)
      if (lastStatus) {
        const gameMap = [
          { key: "canUnlockGame2", name: "Reaction Click" },
          { key: "canUnlockGame3", name: "Memory Match" },
          { key: "canUnlockGame4", name: "Stroop Test" },
          { key: "canUnlockGame5", name: "Sequence Game" },
          { key: "canUnlockGame6", name: "Path Finder" },
          { key: "canUnlockGame7", name: "Sudoku" },
        ];

        gameMap.forEach(game => {
          const wasUnlocked = lastStatus[game.key];
          const isUnlocked = (user.status as any)[game.key];

          // Trigger only when the boolean specifically flips from false to true
          if (wasUnlocked === false && isUnlocked === true) {
            setUnlockedGameName(game.name);
          }
        });
      }
      
      // Update baseline after check to keep states separated
      setLastStatus({ ...user.status });
    }
  }, [user?.status]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-300 font-sans">
      
      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[5%] w-[30%] h-[30%] bg-blue-600/5 blur-[100px] rounded-full" />
      </div>

      <NavbarComponent 
        points={user?.status?.totalStarsCollected || 0} 
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
      />

      <SidebarComponent isOpen={isSidebarOpen} user={user} />

      <main
        className={`pt-24 transition-all duration-500 min-h-screen ${
          isSidebarOpen ? "pl-72" : "pl-0"
        }`}
      >
        <Outlet context={{ user, fetchUserProfile }} />
      </main>

      {/* GLOBAL GAME UNLOCK NOTIFICATION */}
      {unlockedGameName && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-2xl animate-in fade-in duration-500 p-4">
          <div className="relative group max-w-sm w-full">
            
            {/* Close (X) Button */}
            <button 
              onClick={() => setUnlockedGameName(null)}
              className="absolute -top-4 -right-4 z-[1000] w-10 h-10 bg-[#1e293b] border border-white/20 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:border-indigo-500 transition-all shadow-xl group-hover:scale-110 active:scale-90"
            >
              <span className="text-xl font-light">×</span>
            </button>

            {/* Animated Outer Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-emerald-500 to-blue-500 rounded-[3rem] blur opacity-30 animate-pulse"></div>
            
            <div className="relative bg-[#0f172a] border border-white/10 p-10 rounded-[3rem] text-center shadow-2xl overflow-hidden">
              {/* Scanline Effect */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"></div>
              
              <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-emerald-500/30 animate-bounce">
                <span className="text-4xl">🔓</span>
              </div>

              <h2 className="text-emerald-400 font-black text-[10px] uppercase tracking-[0.4em] mb-2">Unlocked</h2>
              <h3 className="text-white text-2xl font-black mb-4 italic uppercase tracking-tighter">Congratulations!</h3>
              
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Task complete — game unlocked
                <span className="block text-indigo-400 font-bold mt-2 font-mono text-lg">[{unlockedGameName}]</span> 
                is now available to play.
              </p>

              <button 
                onClick={() => {
                  setUnlockedGameName(null);
                  navigate("/games");
                }}
                className="w-full bg-indigo-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
              >
                Start Playing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}