import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom"; // Added useOutletContext
import { saveStudyTask, updateStudyTask } from "../../service/StudyListService";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./custom-temporal.css";

interface CreateTaskProps {
  onClose?: () => void;
  onSuccess?: () => void;
  taskToEdit?: any;
}

export default function CreateStudyTaskComponent({ onClose, onSuccess, taskToEdit }: CreateTaskProps) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // BINDING: Access the global refresh function from MainComponent
  const { fetchUserProfile } = useOutletContext<{ fetchUserProfile: () => void }>();
  
  const [startDate, setStartDate] = useState<Date | null>(
    taskToEdit?.startDate ? new Date(taskToEdit.startDate) : new Date()
  );
  const [deadline, setDeadline] = useState<Date | null>(
    taskToEdit?.deadline ? new Date(taskToEdit.deadline) : null
  );
  const [activePicker, setActivePicker] = useState<null | string>(null);

  const isEditMode = !!taskToEdit;

  const formatLocalDate = (date: Date | null) => {
    if (!date || isNaN(date.getTime())) return null;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const loggedInUserId = sessionStorage.getItem("userId");
    const formData = new FormData(e.currentTarget);

    const taskPayload = {
      title: formData.get("title") as string,
      subject: formData.get("subject") as string,
      description: formData.get("description") as string,
      startDate: formatLocalDate(startDate),
      deadline: formatLocalDate(deadline),
      completed: taskToEdit ? taskToEdit.completed : false 
    };

    const action = isEditMode 
        ? updateStudyTask(taskToEdit.id, taskPayload) 
        : saveStudyTask(taskPayload, Number(loggedInUserId || 1));

    action
      .then(() => {
        // FIXED: Always trigger the parent's data refresh before moving away
        if (fetchUserProfile) fetchUserProfile();

        if (onSuccess) {
          onSuccess(); 
          if (onClose) onClose(); 
        } else {
          navigate("/study-tasks"); 
        }
      })
      .catch((err) => {
        if (err.response?.status === 400) alert("Tactical Error: Invalid Deadline.");
        console.error("Sync Failed:", err);
        setIsSubmitting(false);
      });
  };

  // ... (Keep TemporalInput and return statement exactly as they were)
  const TemporalInput = ({ label, date, setDate, type }: any) => {
    const isCalActive = activePicker === `${type}Cal`;
    const isTimeActive = activePicker === `${type}Time`;

    return (
      <div className="space-y-3 relative">
        <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{label}</label>
        <div className="flex gap-3">
          <div className="flex-1 px-5 py-4 rounded-xl border border-white/10 bg-black/20 text-white flex items-center justify-between text-xs">
            <span className="truncate">{date && !isNaN(date.getTime()) ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Select Date"}</span>
            <button type="button" onClick={() => setActivePicker(isCalActive ? null : `${type}Cal`)} className="text-slate-500 hover:text-indigo-400 flex-shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </button>
          </div>

          <div className="flex-1 px-5 py-4 rounded-xl border border-white/10 bg-black/20 text-white flex items-center justify-between text-xs">
            <span className="truncate">{date && !isNaN(date.getTime()) ? date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : "Select Time"}</span>
            <button type="button" onClick={() => setActivePicker(isTimeActive ? null : `${type}Time`)} className="text-slate-500 hover:text-indigo-400 flex-shrink-0">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </button>
          </div>
        </div>

        {isCalActive && (
          <div className="temporal-datepicker-wrapper">
            <DatePicker 
              selected={date && !isNaN(date.getTime()) ? date : new Date()} 
              onChange={(d) => { 
                const newD = d ? new Date(d) : new Date();
                if (date && !isNaN(date.getTime())) {
                  newD.setHours(date.getHours(), date.getMinutes(), 0, 0);
                }
                setDate(newD); 
                setActivePicker(null); 
              }} 
              inline 
              showYearDropdown 
              dropdownMode="select" 
            />
          </div>
        )}
        {isTimeActive && (
          <div className="temporal-datepicker-wrapper">
             <CustomTimePicker 
               currentDate={date}
               onSave={(h: number, m: number, p: string) => {
                const newD = date && !isNaN(date.getTime()) ? new Date(date) : new Date();
                let hour24 = h;
                if (p === "PM" && h < 12) hour24 = h + 12;
                if (p === "AM" && h === 12) hour24 = 0;
                
                newD.setHours(hour24, m, 0, 0);
                setDate(newD);
                setActivePicker(null);
             }} />
          </div>
        )}
      </div>
    );
  };

  return (
    <main className={`flex-1 overflow-y-auto bg-[#0b1224] ${onClose ? 'fixed inset-0 z-[100]' : 'min-h-screen'}`}>
      <header className="bg-[#0b1224]/80 backdrop-blur-md border-b border-white/5 px-8 py-5 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-black text-white uppercase tracking-tight">
          {isEditMode ? "Edit Task" : "Create Study Task"}
        </h1>
        <div className="flex gap-6 items-center">
          <button type="button" onClick={() => onClose ? onClose() : navigate("/study-tasks")} className="text-[10px] font-black uppercase text-slate-500 hover:text-white transition-colors">Cancel</button>
          <button form="task-form" type="submit" disabled={isSubmitting} className={`px-8 py-3 bg-indigo-600 rounded-xl text-[10px] font-black uppercase text-white hover:bg-indigo-500 transition-all ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}>
            {isSubmitting ? "Syncing..." : isEditMode ? "Update Task" : "Save Task"}
          </button>
        </div>
      </header>

      <div className="p-8">
        <form id="task-form" onSubmit={handleSubmit} className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">
          <div className="lg:col-span-2 space-y-8 bg-white/5 rounded-2xl p-8 border border-white/5">
            <h2 className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-6">Mission Briefing</h2>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Task title</label>
              <input required name="title" defaultValue={taskToEdit?.title || ""} className="w-full bg-black/20 border border-white/10 p-6 rounded-xl text-white text-xl font-bold focus:border-indigo-500/50 outline-none transition-colors" placeholder="Enter Title..." />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Detailed description</label>
              <textarea required name="description" defaultValue={taskToEdit?.description || ""} rows={10} className="w-full bg-black/20 border border-white/10 p-6 rounded-xl text-white focus:border-indigo-500/50 outline-none transition-colors" placeholder="Study parameters..." />
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-white/5 rounded-2xl p-8 border border-white/5">
              <h2 className="text-indigo-400 text-[10px] font-black uppercase mb-8 border-b border-white/5 pb-4">Parameters</h2>
              <div className="space-y-8">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Subject </label>
                  <input name="subject" required defaultValue={taskToEdit?.subject || ""} className="w-full bg-black/20 border border-white/10 p-4 rounded-xl text-white font-bold focus:border-indigo-500/50 outline-none transition-colors" placeholder="e.g., Mathematics" />
                </div>
                <TemporalInput label="Start Date" date={startDate} setDate={setStartDate} type="start" />
                <TemporalInput label="Final Deadline" date={deadline} setDate={setDeadline} type="dead" />
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

const CustomTimePicker = ({ onSave, currentDate }: any) => {
  // ... (Keep existing CustomTimePicker exactly as it is)
  const initialDate = currentDate && !isNaN(currentDate.getTime()) ? currentDate : new Date();
  const initialHours24 = initialDate.getHours();
  const initialPM = initialHours24 >= 12;
  const initialHours12 = initialHours24 % 12 || 12;
  const initialMinutes = initialDate.getMinutes();

  const [h, setH] = useState(initialHours12);
  const [m, setM] = useState(initialMinutes);
  const [p, setP] = useState(initialPM ? "PM" : "AM");
  
  const hourRef = useRef<HTMLDivElement>(null);
  const minRef = useRef<HTMLDivElement>(null);
  const ITEM_HEIGHT = 40; 

  useEffect(() => {
    if (hourRef.current) hourRef.current.scrollTop = (h - 1) * ITEM_HEIGHT;
    if (minRef.current) minRef.current.scrollTop = m * ITEM_HEIGHT;
  }, []);

  const handleScroll = (ref: React.RefObject<HTMLDivElement>, setter: (v: number) => void, isHour: boolean) => {
    if (ref.current) {
      const index = Math.round(ref.current.scrollTop / ITEM_HEIGHT);
      const val = isHour ? index + 1 : index;
      setter(isHour ? Math.min(Math.max(val, 1), 12) : Math.min(Math.max(val, 0), 59));
    }
  };

  const scrollToValue = (ref: React.RefObject<HTMLDivElement>, index: number) => {
    if (ref.current) ref.current.scrollTo({ top: index * ITEM_HEIGHT, behavior: "smooth" });
  };

  return (
    <div className="time-selector-concept rounded-2xl p-6 relative overflow-hidden bg-[#0f172a] border border-white/10 shadow-2xl">
      <div className="text-center mb-4">
        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Set Mission Time</span>
      </div>
      <div className="flex justify-center items-center h-48 gap-2 relative">
        <div className="time-picker-center-overlay" />
        <div ref={hourRef} onScroll={() => handleScroll(hourRef, setH, true)} className="w-12 h-full overflow-y-auto snap-scroll-container py-20 relative z-10 no-scrollbar">
          {[...Array(12)].map((_, i) => (
            <div key={i} onClick={() => { setH(i + 1); scrollToValue(hourRef, i); }} className={`snap-item h-[40px] flex items-center justify-center cursor-pointer text-sm transition-all duration-200 ${h === i + 1 ? "text-indigo-400 font-bold scale-125" : "text-slate-600"}`}>
              {i + 1}
            </div>
          ))}
        </div>
        <div className="text-white font-bold pb-1">:</div>
        <div ref={minRef} onScroll={() => handleScroll(minRef, setM, false)} className="w-12 h-full overflow-y-auto snap-scroll-container py-20 relative z-10 no-scrollbar">
          {[...Array(60)].map((_, i) => (
            <div key={i} onClick={() => { setM(i); scrollToValue(minRef, i); }} className={`snap-item h-[40px] flex items-center justify-center cursor-pointer text-sm transition-all duration-200 ${m === i ? "text-indigo-400 font-bold scale-125" : "text-slate-600"}`}>
              {i.toString().padStart(2, '0')}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-l border-white/10 pl-6 z-10">
          <button type="button" onClick={() => setP("AM")} className={`text-[10px] font-black px-3 py-1 rounded transition-colors ${p === "AM" ? "bg-indigo-500/20 text-indigo-400" : "text-slate-600 hover:text-slate-400"}`}>AM</button>
          <button type="button" onClick={() => setP("PM")} className={`text-[10px] font-black px-3 py-1 rounded transition-colors ${p === "PM" ? "bg-indigo-500/20 text-indigo-400" : "text-slate-600 hover:text-slate-400"}`}>PM</button>
        </div>
      </div>
      <button type="button" onClick={() => onSave(h, m, p)} className="w-full mt-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-indigo-500/20">
        Confirm 
      </button>
    </div>
  ); 
};