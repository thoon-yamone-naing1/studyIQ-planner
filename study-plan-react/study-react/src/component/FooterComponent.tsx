import React from 'react';

export default function FooterComponent() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#020617] border-t border-white/5 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-10">
        
        {/* Top Section: Brand & Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-6 group cursor-default">
              <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.3)]">
                <span className="text-white font-bold text-sm italic">S</span>
              </div>
              <span className="text-white font-bold text-lg tracking-tighter uppercase italic">
                Study<span className="text-indigo-500/80">IQ</span>
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 tracking-widest uppercase font-medium">
              Elevating cognitive potential through structured discipline and gamified logic.
            </p>
          </div>

          {/* Navigation Columns */}
          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-6">Operations</h4>
            <ul className="space-y-4">
              <li><a href="#planner" className="text-[10px] text-slate-500 hover:text-indigo-400 tracking-widest uppercase transition-colors">My Planner</a></li>
              <li><a href="#games" className="text-[10px] text-slate-500 hover:text-indigo-400 tracking-widest uppercase transition-colors">Brain Arena</a></li>
              <li><a href="#stats" className="text-[10px] text-slate-500 hover:text-indigo-400 tracking-widest uppercase transition-colors">Intelligence Stats</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-6">Support</h4>
            <ul className="space-y-4">
              <li><a href="#help" className="text-[10px] text-slate-500 hover:text-white tracking-widest uppercase transition-colors">Help Center</a></li>
              <li><a href="#contact" className="text-[10px] text-slate-500 hover:text-white tracking-widest uppercase transition-colors">Contact Us</a></li>
              <li><a href="#terms" className="text-[10px] text-slate-500 hover:text-white tracking-widest uppercase transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Contact/Social Column */}
          <div>
  <h4 className="text-[10px] font-black text-white uppercase tracking-[0.3em] mb-8">
    Contact & Intel
  </h4>
  
  <div className="space-y-5">
    {/* Email Row */}
    <a href="mailto:wisteria@studyiq.com" className="flex items-center gap-4 group">
      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 group-hover:border-indigo-500/30 transition-all">
        <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Secure Mail</span>
        <span className="text-[11px] text-slate-400 group-hover:text-indigo-300 transition-colors">wisteria@studyiq.com</span>
      </div>
    </a>

    {/* Phone Row */}
    <div className="flex items-center gap-4 group">
      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 group-hover:border-indigo-500/30 transition-all">
        <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Direct Line</span>
        <span className="text-[11px] text-slate-400">+95 9 123 456 789</span>
      </div>
    </div>

    {/* Location Row */}
    <div className="flex items-center gap-4 group">
      <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/5 group-hover:border-indigo-500/30 transition-all">
        <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
      </div>
      <div className="flex flex-col">
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">HQ Location</span>
        <span className="text-[11px] text-slate-400">Yangon, Myanmar</span>
      </div>
    </div>
  </div>
</div>
        </div>

        {/* Bottom Section: Legal & Credits */}
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[9px] font-bold text-slate-600 tracking-[0.4em] uppercase">
            © {currentYear} StudyIQ Labs. All Rights Reserved.
          </p>
          
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-bold text-slate-700 uppercase tracking-widest">System Status:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
              <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Operational</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}