import { useEffect, useState } from 'react';
import { ArrowDown, MessageSquare, Mail, Terminal, MapPin, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import { PERSONAL_INFO } from '../data';

export default function Hero() {
  const [time, setTime] = useState<string>('');
  const [greeting, setGreeting] = useState<string>('Hello');

  useEffect(() => {
    const updateTimeAndGreeting = () => {
      const now = new Date();
      
      // Format UTC or local clock nicely
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      setTime(timeStr);

      const hours = now.getHours();
      if (hours < 12) setGreeting('Good Morning');
      else if (hours < 17) setGreeting('Good Afternoon');
      else if (hours < 22) setGreeting('Good Evening');
      else setGreeting('Welcome');
    };

    updateTimeAndGreeting();
    const interval = setInterval(updateTimeAndGreeting, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden bg-[#070a13]"
    >
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-y-1/2 translate-x-1/2 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      {/* Decorative Grid Mesh */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="max-w-4xl py-12 md:py-20">
          
          {/* Main Visual Callout & Title */}
          <div className="flex flex-col items-start gap-6">
            
            {/* Live Clock Status Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300 shadow-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-slate-400">
                {greeting}, I'm Active •
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-400">
                {time || '00:00:00'}
              </span>
            </motion.div>

            {/* Main Displays */}
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-7xl font-display font-extrabold tracking-tight text-white"
              >
                {PERSONAL_INFO.name}
              </motion.h1>
              
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl sm:text-2xl font-semibold bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400 bg-clip-text text-transparent"
              >
                {PERSONAL_INFO.title}
              </motion.h2>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed font-sans"
            >
              {PERSONAL_INFO.subTitle}
            </motion.p>

            {/* Buttons & Instant Connections */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-4 items-center mt-4 w-full sm:w-auto"
            >
              {/* Primary: Explore CTA */}
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-3 rounded-xl transition-all duration-300 hover:scale-102 active:scale-98 shadow-lg shadow-indigo-600/20 border border-indigo-400/30 group cursor-pointer"
              >
                Explore Works
                <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
              </a>

              {/* Required WhatsApp Button with Icon and Number */}
              <a
                href={PERSONAL_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/30 hover:border-emerald-400 px-5 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-102 active:scale-98 cursor-pointer"
                title="Connect via WhatsApp"
              >
                <MessageSquare className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">WhatsApp Chat</span>
              </a>

              {/* Required Gmail Button with Icon and Email address */}
              <a
                href={PERSONAL_INFO.gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/30 hover:border-indigo-400 px-5 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-102 active:scale-98 cursor-pointer"
                title="Compose Gmail"
              >
                <Mail className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">Email joshirugved10</span>
              </a>
            </motion.div>

            {/* Quick Metadata Info */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-wrap gap-y-2 gap-x-6 text-xs font-mono text-slate-500 mt-6"
            >
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {PERSONAL_INFO.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                Open to Remote
              </span>
            </motion.div>

          </div>
          
        </div>
      </div>
    </section>
  );
}
