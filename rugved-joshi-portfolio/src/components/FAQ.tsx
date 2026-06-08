import { useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, Sparkles, Video, Settings, Play, CheckCircle2, CreditCard } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
  icon: ReactNode;
  tag?: string;
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqData: FAQItem[] = [
    {
      question: "What kinds of marketing videos and commercial ads do you create?",
      answer: "We specialize in cinematic 3D product simulation videos, social media video ads (Instagram Reels, YouTube Shorts, TikTok), high-end promotional commercial ads, corporate explainer videos, and technical visual walkthroughs. Each asset is optimized to make your brand look modern, professional, and engaging.",
      icon: <Video className="w-5 h-5 text-indigo-400" />,
      tag: "Video Formats"
    },
    {
      question: "How do you customize videos as per my business requirements?",
      answer: "Every design is fully tailored around your goals! We align the color palette with your brand identity, choreograph dynamic camera angles around key product features, select fitting licensed soundtracks, and insert high-impact call-to-actions to spark consumer interest. You can submit your own footage, logos, and raw copy, or let us build the creative structure from scratch.",
      icon: <Sparkles className="w-5 h-5 text-emerald-400" />,
      tag: "Customization"
    },
    {
      question: "What does the typical video production workflow look like?",
      answer: "Our pipeline consists of 4 highly collaborative phases: 1) Briefing & Concept (outlining goals and mood), 2) Storyboarding & Pre-visual (deciding timing and framing), 3) Rendering & Motion Design (finalizing high-fidelity 3D lighting, simulated physics, physical effects), and 4) Post-Production (color-grading, music sync, revisions, final delivery).",
      icon: <Settings className="w-5 h-5 text-fuchsia-400" />,
      tag: "Streamlined Workflow"
    },
    {
      question: "What is your typical delivery timeline and file format?",
      answer: "Most custom promotional ads are delivered within 12 to 48 hours depending on complexity and revision rounds. Final deliveries are exported in premium Web-optimized MP4/ProRes formats, formatted in your required aspects (horizontal 16:9 for websites/YouTube or vertical 9:16 for mobile reels/shorts).",
      icon: <Play className="w-5 h-5 text-amber-400" />,
      tag: "Speed & Access"
    },
    {
      question: "Do you offer revisions to ensure the ad matches my vision?",
      answer: "Yes, absolutely! Each of our production runs includes iterative review rounds. We preview draft animatics and mid-renders with you to refine text overlays, sync audio beats, and polish transitions so you are 100% satisfied with the outcome.",
      icon: <CheckCircle2 className="w-5 h-5 text-sky-400" />,
      tag: "Quality Guard"
    },
    {
      question: "What about the payment?",
      answer: "Client should pay 50% advance and 50% after completing work.",
      icon: <CreditCard className="w-5 h-5 text-rose-450" />,
      tag: "Payment Terms"
    }
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 bg-[#070a13] relative overflow-hidden border-t border-slate-900">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-mono tracking-wider uppercase mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            FAQ Section
          </div>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight">
            Production &amp; Marketing <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">FAQ</span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base leading-relaxed">
            Got questions about standard turnaround times, design customization, or project workflows? Here is how we craft high-impact commercial ads.
          </p>
        </div>

        {/* Expandable Accordion */}
        <div className="space-y-4">
          {faqData.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                id={`faq-item-${idx}`}
                className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                  isOpen
                    ? 'bg-[#0c1122]/90 border-indigo-500/30 shadow-lg shadow-indigo-950/10'
                    : 'bg-[#090d19]/80 border-slate-900 hover:border-slate-800/80'
                }`}
              >
                {/* Accordion Trigger */}
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full px-6 py-5 text-left flex items-start justify-between gap-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 group"
                  aria-expanded={isOpen}
                >
                  <div className="flex gap-4 items-start">
                    <div className={`p-2.5 rounded-xl border transition-all duration-300 ${
                      isOpen
                        ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300 scale-102'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 group-hover:text-slate-300'
                    }`}>
                      {item.icon}
                    </div>
                    <div className="space-y-1">
                      {item.tag && (
                        <span className="inline-block text-[10px] font-mono font-medium tracking-wider text-slate-500 uppercase">
                          {item.tag}
                        </span>
                      )}
                      <h3 className={`text-base font-semibold font-display tracking-tight transition-colors duration-200 ${
                        isOpen ? 'text-white' : 'text-slate-200 group-hover:text-white'
                      }`}>
                        {item.question}
                      </h3>
                    </div>
                  </div>
                  
                  <div className={`p-1 rounded-lg transition-transform duration-300 ${
                    isOpen ? 'rotate-180 bg-indigo-500/10 text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}>
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                {/* Accordion Body with Motion */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="border-t border-slate-900 bg-slate-950/20"
                    >
                      <div className="px-6 py-5 pl-[3.8rem]">
                        <p className="text-slate-300 text-sm md:text-[0.925rem] leading-relaxed font-sans">
                          {item.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="text-center mt-12 bg-slate-950/30 rounded-2xl border border-slate-900 p-6 max-w-2xl mx-auto">
          <p className="text-xs text-slate-400 leading-relaxed">
            Have a unique requirement not covered here? Feel free to write to us directly or launch an instant chat. We are happy to tailor the commercial video pipelines exactly to your expectations!
          </p>
        </div>
      </div>
    </section>
  );
}
