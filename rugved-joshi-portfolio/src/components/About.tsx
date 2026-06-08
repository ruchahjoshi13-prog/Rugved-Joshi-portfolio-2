import { motion } from 'motion/react';
import { PERSONAL_INFO } from '../data';

export default function About() {
  return (
    <section id="about" className="py-24 bg-[#090d16] relative transition-colors">
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-80 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center gap-2 mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-indigo-400">01 / About Me</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white">
            Professional Summary & Capabilities
          </h2>
          <div className="h-1 w-20 bg-indigo-500 rounded mt-2" />
        </div>

        {/* Content Centered Layout */}
        <div className="space-y-12">
          
          {/* Biography */}
          <div className="space-y-5">
            <h3 className="text-2xl font-bold text-white font-display flex items-center justify-center gap-2">
              About Me 👋
            </h3>
            
            <div className="max-w-3xl mx-auto space-y-5 text-slate-300 text-sm sm:text-base leading-relaxed font-sans text-center sm:text-left">
              <p>
                Hi, I’m <strong className="text-white font-semibold">Rugved Joshi</strong> — helping <strong className="text-white font-semibold">small businesses</strong> grow online with <span className="inline-flex items-center gap-1"><span className="text-red-500">🔴</span> <strong className="text-indigo-300 font-semibold">smart, affordable, AI-powered digital solutions</strong></span> 🚀
              </p>
              
              <p>
                I create <strong className="text-emerald-300 font-semibold">modern websites 🌐, eye-catching thumbnails 🎨, product marketing designs 📢, menus 🍽️, and professional service cards 💼</strong> that help small businesses <strong className="text-white font-semibold">look professional and attract more customers</strong> ✨
              </p>
              
              <p>
                I believe every small business deserves a <span className="inline-flex items-center gap-1"><span className="text-red-500">🔴</span> <strong className="text-indigo-300 font-semibold">strong online presence</strong></span> without spending a huge budget 💡
              </p>
              
              <p>
                Using AI tools, I help businesses <span className="inline-flex items-center gap-1"><span className="text-red-500">🔴</span> <strong className="text-emerald-300 font-semibold">save time ⏳, improve branding ✨, and grow faster 📈</strong></span> in a simple, affordable, and professional way 🤝
              </p>

              <p className="pt-4 font-semibold text-indigo-400 flex items-center justify-center gap-1.5 sm:text-xl">
                🔴 <strong className="bg-gradient-to-r from-red-500 via-indigo-400 to-emerald-400 bg-clip-text text-transparent font-extrabold">Let’s build something amazing for your business! 🚀</strong>
              </p>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
