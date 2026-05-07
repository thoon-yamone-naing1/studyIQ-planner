import { useEffect, useState, useRef } from "react";
import type { UserDto } from "../../model/UserDto";
import {
  changeCompleted,
  changeInProgress,
  deleteStudyTask,
} from "../../service/StudyListService";

import FooterComponent from "../FooterComponent";
import CreateStudyTaskComponent from "./CreateStudyTaskComponent";
import { useNavigate, useOutletContext } from "react-router-dom";

export default function StudyListComponent() {
  const { user, fetchUserProfile } = useOutletContext<{
    user: UserDto | null;
    fetchUserProfile: () => void;
  }>();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null);

  const [showBriefing, setShowBriefing] = useState(false);
  const [isFirstTime, setIsFirstTime] = useState(false);

  // Animation state for +10 Points
  const [animatingTaskId, setAnimatingTaskId] = useState<number | null>(null);

  // Star Achievement State
  const [showStarModal, setShowStarModal] = useState(false);
  const prevStarsRef = useRef<number | undefined>(
    user?.status?.totalStarsCollected,
  );

  const navigator = useNavigate();

  // Handle Onboarding Briefing
  useEffect(() => {
    const hasSeenBriefing = localStorage.getItem(`briefing_seen_${user?.id}`);
    if (user && !hasSeenBriefing) {
      setIsFirstTime(true);
      setShowBriefing(true);
    }
  }, [user]);

  // DETECT STAR INCREASE
  useEffect(() => {
    const currentStars = user?.status?.totalStarsCollected;

    if (
      prevStarsRef.current !== undefined &&
      currentStars !== undefined &&
      currentStars > prevStarsRef.current
    ) {
      setShowStarModal(true);
    }

    prevStarsRef.current = currentStars;
  }, [user?.status?.totalStarsCollected]);

  const closeBriefing = () => {
    setShowBriefing(false);
    if (user) {
      localStorage.setItem(`briefing_seen_${user?.id}`, "true");
      setIsFirstTime(false);
    }
  };

  const changeCompletedHandler = (id: number) => {
    changeCompleted(id)
      .then(() => {
        // Trigger the +10 Points animation
        setAnimatingTaskId(id);
        setTimeout(() => setAnimatingTaskId(null), 2000); // Reset after animation
        fetchUserProfile();
      })
      .catch((error) => console.error(error));
  };

  const changeInProgressHandler = (id: number) => {
    changeInProgress(id)
      .then(() => fetchUserProfile())
      .catch((error) => console.error(error));
  };

  const confirmDeleteHandler = () => {
    if (taskToDelete !== null) {
      deleteStudyTask(taskToDelete)
        .then(() => {
          fetchUserProfile();
          setTaskToDelete(null);
        })
        .catch((err) => {
          console.error("Deletion failed:", err);
          setTaskToDelete(null);
        });
    }
  };

  const studyList = user?.tasks || [];

  return (
    <div>
      {/* STAR ACHIEVEMENT MODAL */}
      {showStarModal && (
        <div className="fixed inset-0 z-[700] flex items-center justify-center bg-[#0b1224]/80 backdrop-blur-xl animate-in zoom-in duration-300 p-4">
          <div className="relative group max-w-sm w-full">
            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 rounded-[3rem] blur opacity-40 animate-pulse"></div>
            <div className="relative bg-[#0f172a] border border-yellow-500/30 p-10 rounded-[3rem] text-center shadow-2xl">
              <div className="w-24 h-24 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-yellow-500/20">
                <span className="text-6xl animate-bounce">⭐</span>
              </div>
              <h2 className="text-yellow-500 font-black text-[10px] uppercase tracking-[0.4em] mb-2">
                Achievement Unlocked
              </h2>
              <h3 className="text-white text-2xl font-black mb-4 italic uppercase tracking-tighter">
                You Earned a Star!
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Exceptional work! You have successfully completed 3 tasks and
                get 1 New Star for the Brain Game.
              </p>
              <button
                onClick={() => setShowStarModal(false)}
                className="w-full bg-yellow-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-yellow-500 transition-all active:scale-95 shadow-lg shadow-yellow-500/20"
              >
                Collect Reward
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MISSION BRIEFING MODAL */}
      {showBriefing && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-[#0b1224]/90 backdrop-blur-xl animate-in fade-in duration-500 p-4">
          <div className="bg-white/5 border border-white/10 p-8 md:p-12 rounded-[3rem] max-w-2xl w-full text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent"></div>

            <h2 className="text-indigo-400 font-black text-xs uppercase tracking-[0.4em] mb-4">
              {isFirstTime ? "Let’s Get Started" : "Good to See You Again"}
            </h2>
            <h3 className="text-white text-3xl md:text-4xl font-black mb-6 italic uppercase tracking-tighter">
              {isFirstTime
                ? `Welcome, ${user?.username}`
                : `Welcome Back, ${user?.username}`}
            </h3>

            <div className="space-y-6 text-left mb-10">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold shrink-0">
                  01
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm uppercase tracking-wide">
                    Start Planning Your Study
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed mt-1">
                    Plan your study tasks, set deadlines, and keep track of your
                    progress.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                  02
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm uppercase tracking-wide">
                    Brain Games
                  </h4>
                  <p className="text-slate-400 text-xs leading-relaxed mt-1">
                    Play fun brain games to improve your memory, focus, and
                    reaction speed during breaks.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={closeBriefing}
              className="w-full bg-indigo-600 text-white font-black uppercase text-xs tracking-widest py-5 rounded-2xl hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-500/20"
            >
              Start Planning
            </button>
          </div>
        </div>
      )}

      {isModalOpen && (
        <CreateStudyTaskComponent
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchUserProfile}
        />
      )}

      <div className="max-w-[1600px] mx-auto px-6 lg:px-12 pb-20 relative z-10">
        <header className="mb-16">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-indigo-500"></span>
              <h1 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.5em]">
                Strategic Operations
              </h1>
            </div>

            {!isFirstTime && (
              <button
                onClick={() => setShowBriefing(true)}
                className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-indigo-400 hover:border-indigo-500/50 transition-all"
                title="System Info"
              >
                <span className="font-black italic text-xs">?</span>
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h2 className="text-4xl md:text-5xl font-extralight text-white tracking-tight uppercase">
              Current{" "}
              <span className="font-black italic text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-slate-500">
                Study Plans
              </span>
            </h2>
            <div className="flex items-center gap-4">
              <button
                onClick={() =>
                  navigator("/progress", { state: { userData: user } })
                }
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-95 border border-indigo-400/30"
              >
                View Analytics
              </button>
              <div className="flex gap-4">
                <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg backdrop-blur-md">
                  <p className="text-[9px] uppercase tracking-widest text-slate-500 font-bold mb-1">
                    Active Missions
                  </p>
                  <p className="text-xl font-mono text-white">
                    {studyList.length}
                  </p>
                </div>
                <div className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg backdrop-blur-md">
                  <p className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold mb-1">
                    Completed Tasks
                  </p>
                  <p className="text-xl font-mono text-indigo-300">
                    {studyList.filter((task) => task.completed).length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {!user ? (
          <div className="flex flex-col items-center gap-6 py-40 justify-center">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-2 border-indigo-500/20 rounded-full" />
              <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin" />
            </div>
            <span className="text-[10px] text-indigo-400 uppercase tracking-[0.4em] font-black animate-pulse">
              Synchronizing Uplink...
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div
              onClick={() => navigator("/create-task")}
              className="group relative p-[1px] rounded-2xl transition-all duration-500 hover:scale-[1.02] cursor-pointer"
            >
              <div className="absolute inset-0 border-2 border-dashed border-indigo-500/20 rounded-2xl group-hover:border-indigo-500/50 transition-colors" />
              <div className="relative bg-[#0b1224]/50 backdrop-blur-xl rounded-2xl p-6 h-full flex flex-col items-center justify-center min-h-[320px] border border-white/5">
                <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-indigo-500/20 transition-all duration-500">
                  <svg
                    className="w-8 h-8 text-indigo-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <h3 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em]">
                  Initialize Mission
                </h3>
                <p className="text-slate-500 text-[11px] mt-2 font-medium">
                  Add new tactical study plan
                </p>
              </div>
            </div>

            {studyList.map((task) => (
              <div
                key={task.id}
                className="group relative p-[1px] rounded-2xl transition-all duration-500 hover:scale-[1.02]"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 rounded-2xl group-hover:from-indigo-500/30 group-hover:to-blue-600/30 transition-all duration-500" />
                <div className="relative bg-[#0b1224] rounded-2xl p-6 flex flex-col h-full min-h-[340px]">
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {task.subject}
                        </span>
                      </div>
                      <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {task.deadline
                          ? task.deadline
                              .split(".")[0]
                              .replace("T", " ")
                              .slice(0, 16)
                          : "No Deadline Set"}
                      </span>
                    </div>
                    <button className="p-2 bg-white/5 rounded-lg border border-white/5 text-slate-500 hover:text-amber-400 transition-all">
                      ⭐
                    </button>
                  </div>

                  <h3 className="text-white text-xl font-bold mb-2 uppercase tracking-tight group-hover:text-indigo-300 transition-colors line-clamp-2 leading-tight">
                    {task.title}
                  </h3>

                  <p className="text-slate-400 text-[13px] leading-relaxed font-medium line-clamp-3 opacity-80 flex-grow mb-6">
                    {task.description ||
                      "Establish mission parameters for this sector..."}
                  </p>

                  <div className="flex items-center justify-between mb-6 pt-4 border-t border-white/5 relative">
                    <div className="flex items-center gap-2 text-[10px] font-black tracking-[0.2em]">
                      <span className="text-white">STATUS:</span>
                      <span
                        className={`relative transition-all duration-500 flex items-center gap-2 ${task.completed ? "text-emerald-400" : "text-sky-400"}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor] ${!task.completed ? "animate-pulse" : ""}`}
                        />
                        {task.completed ? "COMPLETED" : "IN PROGRESS"}

                        {/* SMOOTH +10 POINTS POPUP */}
                        {animatingTaskId === task.id && (
                          <span className="absolute left-0 -top-4 font-black text-xs italic text-emerald-400 animate-point-pop">
                            +10 Points
                          </span>
                        )}
                      </span>
                    </div>

                    <div className="flex bg-black/40 p-1 rounded-xl border border-white/10 backdrop-blur-md">
                      <button
                        onClick={() => changeInProgressHandler(task.id)}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-500 ${!task.completed ? "bg-sky-500/20 text-sky-400 shadow-[0_0_15px_rgba(56,189,248,0.3)] ring-1 ring-sky-500/50 scale-105" : "text-slate-600 hover:text-slate-400 hover:bg-white/5"}`}
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                      </button>

                      <button
                        onClick={() => changeCompletedHandler(task.id)}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-500 ${task.completed ? "bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.3)] ring-1 ring-emerald-500/50 scale-105" : "text-slate-600 hover:text-slate-400 hover:bg-white/5"}`}
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => setEditingTask(task)}
                      className="flex-1 py-3 text-xs font-black uppercase tracking-widest border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all active:scale-95"
                    >
                      Edit Task
                    </button>
                    <button
                      onClick={() => setTaskToDelete(task.id)}
                      className="flex-1 py-3 flex justify-center items-center gap-3 bg-white/5 text-slate-400 border border-white/10 hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <FooterComponent />

      {editingTask && (
        <CreateStudyTaskComponent
          taskToEdit={editingTask}
          onClose={() => setEditingTask(null)}
          onSuccess={() => {
            setEditingTask(null);
            fetchUserProfile();
          }}
        />
      )}

      {taskToDelete !== null && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#0b1224]/80 backdrop-blur-md">
          <div className="bg-[#0f172a] border border-white/10 p-8 rounded-2xl max-w-sm w-full shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-red-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h2 className="text-white text-xl font-bold uppercase tracking-tight mb-2">
                Delete Task?
              </h2>
              <p className="text-slate-400 text-sm mb-8">
                Are you sure? Deleting this task is permanent—there’s no way to
                undo it.
              </p>
              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setTaskToDelete(null)}
                  className="flex-1 py-3 text-[10px] font-black uppercase text-slate-500 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteHandler}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl text-[10px] font-black uppercase text-white shadow-lg shadow-red-500/20 transition-all active:scale-95"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
