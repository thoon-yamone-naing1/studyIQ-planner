import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { UserDto } from "../model/UserDto";
import FooterComponent from "./FooterComponent";

export default function ScheduleComponent() {
  const { user } = useOutletContext<{ user: UserDto | null }>();
  const [currentDate, setCurrentDate] = useState(new Date());

  const tasks = user?.tasks || [];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthName = currentDate.toLocaleString('default', { month: 'short' });

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const getTasksForDay = (day: number) => {
    return tasks.filter(task => {
      if (!task.deadline) return false;
      const d = new Date(task.deadline);
      return d.getDate() === day && 
             d.getMonth() === currentDate.getMonth() && 
             d.getFullYear() === currentDate.getFullYear();
    });
  };

  return (
    <div className="min-h-screen bg-[#040916] flex flex-col"> {/* Lightened main background */}
      <div className="max-w-5xl mx-auto w-full px-6 py-10 flex-grow">
        
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-indigo-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.6)]" />
            <div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic leading-none">
                Mission <span className="text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.4)]">Timeline</span>
              </h2>
              <span className="text-[9px] font-black text-indigo-300/60 uppercase tracking-[0.3em]">Temporal Grid Active</span>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white/5 p-1.5 rounded-xl border border-white/20 backdrop-blur-md shadow-xl">
            <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-all">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white w-28 text-center">
              {monthName} {currentDate.getFullYear()}
            </span>
            <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-all">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </header>

        {/* Brighter Grid Surface */}
        <div className="bg-[#0d0e2f] rounded-[2rem] border border-white/10 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.3)]">
          {/* Weekdays */}
          <div className="grid grid-cols-7 border-b border-white/10 bg-white/5">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-3 text-center text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">
                {day}
              </div>
            ))}
          </div>

          {/* Grid Rows */}
          <div className="grid grid-cols-7 auto-rows-[110px]">
            {[...Array(firstDayOfMonth)].map((_, i) => (
              <div key={`empty-${i}`} className="border-r border-b border-white/5 bg-black/20" />
            ))}

            {[...Array(daysInMonth)].map((_, i) => {
              const day = i + 1;
              const dayTasks = getTasksForDay(day);
              const isToday = day === new Date().getDate() && currentDate.getMonth() === new Date().getMonth();

              return (
                <div key={day} className={`border-r border-b border-white/10 p-3 transition-all duration-300 hover:bg-white/5 relative group ${isToday ? 'bg-indigo-500/20' : ''}`}>
                  <span className={`text-[12px] font-mono ${isToday ? 'text-indigo-300 font-black drop-shadow-[0_0_5px_rgba(165,180,252,0.5)]' : 'text-slate-400 font-bold'}`}>
                    {day.toString().padStart(2, '0')}
                  </span>
                  
                  <div className="mt-2 space-y-1.5">
                    {dayTasks.slice(0, 3).map(task => (
                      <div 
                        key={task.id} 
                        className={`px-2 py-1 rounded-md text-[9px] font-black uppercase truncate border shadow-sm ${
                          task.completed 
                            ? 'bg-emerald-400/20 border-emerald-400/40 text-emerald-300' 
                            : 'bg-indigo-400/20 border-indigo-400/40 text-indigo-100'
                        }`}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-[8px] text-indigo-300/80 font-black ml-1 tracking-widest">
                        + {dayTasks.length - 3} OBJECTIVES
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* High-Contrast Legend */}
        <div className="mt-8 flex gap-8 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Active Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Completed</span>
          </div>
        </div>
      </div>
      
      <FooterComponent />
    </div>
  );
}