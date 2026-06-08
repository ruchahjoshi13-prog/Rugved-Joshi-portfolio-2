import { ArrowUp, Github, Linkedin, MessageSquare, Mail } from 'lucide-react';
import { PERSONAL_INFO } from '../data';

export default function Footer() {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#050811] border-t border-slate-900 py-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Logo Name */}
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-display font-bold text-base text-white tracking-tight">
              Rugved Joshi<span className="text-indigo-500 font-extrabold">.</span>
            </span>
            <p className="text-[11px] font-mono text-slate-600">
            </p>
          </div>

          {/* Quick Access links */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-mono">
            <a href="#home" className="hover:text-indigo-400 transition-colors">Home</a>
            <a href="#about" className="hover:text-indigo-400 transition-colors">About</a>
            <a href="#projects" className="hover:text-indigo-400 transition-colors">Projects</a>
            <a href="#experience" className="hover:text-indigo-400 transition-colors">Experience</a>
            <a href="#contact" className="hover:text-indigo-400 transition-colors">Contact</a>
          </div>

          {/* Instant Channels */}
          <div className="flex items-center space-x-3">
            <a
              href={PERSONAL_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-emerald-500/5 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/10 hover:border-emerald-400 transition-all cursor-pointer"
              title="Chat WhatsApp"
            >
              <MessageSquare className="w-4 h-4" />
            </a>
            <a
              href={PERSONAL_INFO.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-indigo-500/5 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/10 hover:border-indigo-400 transition-all cursor-pointer"
              title="Send Email"
            >
              <Mail className="w-4 h-4" />
            </a>
            <button
              onClick={handleScrollTop}
              className="p-2 rounded-lg bg-slate-900 border border-slate-850 text-slate-400 hover:text-white hover:border-indigo-500 transition-all cursor-pointer"
              title="Scroll to Top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Footer divider */}
        <div className="mt-8 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-slate-600 text-center sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} Rugved Joshi. All rights reserved.
          </p>
          <p className="flex items-center justify-center gap-1">
            Designed & Compiled locally • 2026
          </p>
        </div>

      </div>
    </footer>
  );
}
