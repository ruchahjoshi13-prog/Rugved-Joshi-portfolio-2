import { Briefcase, MapPin, Calendar, CheckSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { WORK_EXPERIENCE } from '../data';

export default function Experience() {
  return (
    <section id="experience" className="py-24 bg-[#090d16] relative">
      <div className="absolute bottom-1/4 left-10 w-96 h-96 rounded-full bg-slate-900/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-start gap-2 mb-20 animate-fade-in">
          <span className="font-mono text-xs uppercase tracking-widest text-indigo-400">03 / Work History</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white">
            Professional Experience Timeline
          </h2>
          <div className="h-1 w-20 bg-indigo-500 rounded mt-2" />
        </div>

        {/* Timeline body */}
        <div className="relative max-w-3xl mx-auto pl-6 sm:pl-8 border-l-2 border-slate-800 space-y-12 sm:space-y-16">
          {WORK_EXPERIENCE.map((company, index) => {
            const isFirst = index === 0;
            return (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative space-y-4"
              >
                {/* Timeline node */}
                <span className="absolute left-[-31px] sm:left-[-39px] top-1.5 flex h-4 sm:h-6 w-4 sm:w-6 items-center justify-center rounded-full bg-[#090d16] border-2 border-slate-700 z-10">
                  {company.isCurrent ? (
                    <span className="relative flex h-2 sm:h-3 w-2 sm:w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 sm:h-3 w-2 sm:w-3 bg-indigo-500"></span>
                    </span>
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-slate-500" />
                  )}
                </span>

                {/* Node Label / Meta */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-white font-display">
                      {company.role}
                    </h3>
                    <p className="text-sm font-semibold text-indigo-400 flex items-center gap-1.5 pt-0.5">
                      <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                      {company.company}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {company.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {company.location}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="text-slate-300 text-sm leading-relaxed">
                  {company.description}
                </p>

                {/* Accomplishments checklist */}
                {company.bullets && company.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1.5">
                    {company.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
                        <CheckSquare className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Experience Technologies */}
                {company.skills && company.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-3">
                    {company.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
