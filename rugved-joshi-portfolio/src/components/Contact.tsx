import { useState } from 'react';
import { MessageSquare, Mail, MapPin, Globe, Copy, Check, AlertCircle } from 'lucide-react';
import { PERSONAL_INFO } from '../data';
import { motion } from 'motion/react';

export default function Contact() {
  const [copiedStatus, setCopiedStatus] = useState<string | null>(null);
  const [isBulbHovered, setIsBulbHovered] = useState(false);

  const handleActionClick = (type: string) => {
    navigator.clipboard.writeText('joshirugved10@gmail.com');
    setCopiedStatus(type);
    setTimeout(() => {
      setCopiedStatus(null);
    }, 6000);
  };

  return (
    <section id="contact" className="py-24 bg-[#070a13] relative overflow-hidden">
      <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full bg-indigo-600/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center gap-2 mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-indigo-400">03 / Get In Touch</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white">
            Start A Conversation
          </h2>
          <div className="h-1 w-20 bg-indigo-500 rounded mt-2" />
        </div>

        <div className="max-w-2xl mx-auto space-y-8">
          
          {/* Contact Direct Cards (WhatsApp, Email details) */}
          <div className="space-y-6 text-center">
            <div className="space-y-3">
              <h3 className="text-xl sm:text-2xl font-bold text-white font-display">
                Let's construct something awesome!
              </h3>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed font-sans max-w-xl mx-auto">
                Founders, creators, or small businesses — I am readily available for freelance projects and modern digital collaborations. Feel free to reach out via WhatsApp or email!
              </p>
            </div>

            {/* Quick stats / coordinates list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-left">
              {/* WhatsApp Required Button */}
              <a
                href={PERSONAL_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/60 hover:bg-emerald-500/10 group transition-all duration-300"
              >
                <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold uppercase text-slate-500">
                    Direct WhatsApp
                  </p>
                  <p className="text-slate-200 text-sm font-semibold pt-0.5 group-hover:text-white transition-colors">
                    +91 988188 0364
                  </p>
                  <span className="text-[10px] text-emerald-400/80 font-mono flex items-center gap-1 pt-0.5">
                    Click to Open WhatsApp Chat &raquo;
                  </span>
                </div>
              </a>

              {/* Gmail Required Button */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="flex flex-col gap-4 p-5 rounded-xl bg-indigo-500/5 border border-indigo-500/20 relative overflow-hidden group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono font-semibold uppercase text-slate-500">
                      Send Email Message
                    </p>
                    <p className="text-slate-200 text-sm font-semibold pt-0.5">
                      joshirugved10@gmail.com
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1.5 pt-3.5 border-t border-indigo-500/10">
                  <a
                    href={PERSONAL_INFO.gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleActionClick('gmail')}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600 border border-emerald-500/20 hover:border-emerald-500/60 text-emerald-400 hover:text-white text-xs font-bold transition-all duration-300 text-center cursor-pointer"
                    title="Launches Google Mail compose tab to joshirugved10@gmail.com"
                  >
                    Send on Gmail (Web)
                  </a>
                  <a
                    href={PERSONAL_INFO.mailtoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleActionClick('mailto')}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500/60 text-indigo-400 hover:text-white text-xs font-bold transition-all duration-300 text-center cursor-pointer"
                    title="Opens default localized device mailbox app"
                  >
                    Open Mail App
                  </a>
                </div>

                {copiedStatus && (
                  <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs flex items-start gap-2.5 mt-2 animate-fade-in">
                    <AlertCircle className="w-4 h-4 text-indigo-300 flex-shrink-0 mt-0.5" />
                    <div className="text-left space-y-1">
                      <p className="font-bold text-white">Address Copied to Clipboard!</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        To bypass sandboxed iframe restrictions, we've pre-copied <strong className="text-white font-mono font-bold">joshirugved10@gmail.com</strong> for you. If a redirection got blocked, simply paste it into your preferred mail app composer.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>

          {/* Golden 3D Luminous Badge */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            onMouseEnter={() => setIsBulbHovered(true)}
            onMouseLeave={() => setIsBulbHovered(false)}
            whileHover={{ scale: 1.025 }}
            className={`mt-12 p-8 rounded-2xl bg-[#0a0f1d] border-2 transition-all duration-300 text-center relative overflow-hidden group select-none ${
              isBulbHovered
                ? 'border-amber-400/80 shadow-[0_0_40px_rgba(245,158,11,0.65),_0_0_20px_rgba(251,191,36,0.5),_inset_0_0_20px_rgba(251,191,36,0.3)]'
                : 'border-amber-500/30 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
            }`}
          >
            {/* 16K Bulb Flash Back-glow Layer */}
            {isBulbHovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: [0.15, 0.45, 0.25, 0.45, 0.35, 0.45],
                  scale: [1, 1.15, 1.08, 1.2, 1.1, 1.15],
                }}
                transition={{
                  duration: 0.6,
                  ease: "easeInOut",
                  times: [0, 0.1, 0.25, 0.4, 0.55, 1],
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
                className="absolute inset-0 bg-gradient-to-r from-amber-500/15 via-yellow-400/22 to-amber-500/15 rounded-2xl blur-3xl pointer-events-none"
                style={{ zIndex: 0 }}
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
            <div className={`absolute -inset-[1px] bg-gradient-to-r from-amber-500/20 via-yellow-400/30 to-amber-500/20 rounded-2xl blur-md pointer-events-none transition-opacity duration-300 ${isBulbHovered ? 'opacity-80' : 'opacity-60'}`} style={{ zIndex: -1 }} />

            <h4
              className={`text-2xl sm:text-3xl font-display font-extrabold leading-snug tracking-tight text-transparent bg-clip-text bg-gradient-to-b py-3 uppercase transition-all duration-300 relative z-10 ${
                isBulbHovered 
                  ? 'from-amber-100 via-yellow-100 to-amber-300' 
                  : 'from-amber-200 via-amber-300 to-amber-400'
              }`}
              style={{
                textShadow: isBulbHovered
                  ? '0 0 8px rgba(255, 255, 255, 0.75), 0 0 15px rgba(245, 158, 11, 0.65), 0 0 25px rgba(251, 191, 36, 0.5), 0 1px 0 #b5891a'
                  : '0 1px 0 #b5891a, 0 1px 4px rgba(0,0,0,0.8)',
              }}
            >
              100+ Happy Clients & 250+ Successfully Completed Orders
            </h4>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
