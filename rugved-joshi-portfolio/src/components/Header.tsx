import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Github, Linkedin, MessageSquare, Mail, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PERSONAL_INFO } from '../data';

interface HeaderProps {
  activeSection: string;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export default function Header({ activeSection, theme, toggleTheme }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ];

  const scrollToSection = (href: string) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0b0f19]/80 backdrop-blur-md border-b border-slate-800/60 shadow-lg shadow-slate-950/20 py-4'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo / Name */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#home');
            }}
            className="flex items-center space-x-2 group"
          >
            <span className="font-display font-bold text-lg md:text-xl tracking-tight text-white group-hover:text-indigo-400 transition-colors">
              Rugved<span className="text-indigo-500 font-extrabold group-hover:text-indigo-300">.</span>Joshi
            </span>
            <span className="hidden sm:inline-block text-[10px] uppercase font-mono tracking-widest px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700/50">
              Dev
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.href.slice(1);
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className={`relative px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 hover:text-white ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-slate-800/50 rounded-lg -z-10 border border-slate-700/30"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Connect Buttons (WhatsApp & Gmail) */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Theme Toggler */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/50 hover:border-slate-505 text-slate-300 hover:text-white transition-all duration-300 cursor-pointer flex items-center justify-center h-[38px] w-[38px]"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? (
                <Sun className="w-4.5 h-4.5 text-amber-400" />
              ) : (
                <Moon className="w-4.5 h-4.5 text-indigo-400" />
              )}
            </button>
            <a
              href={PERSONAL_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all duration-300"
              title="Chat on WhatsApp"
            >
              <MessageSquare className="w-4.5 h-4.5" />
            </a>
            <a
              href={PERSONAL_INFO.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all duration-300"
              title="Compose Email"
            >
              <Mail className="w-4.5 h-4.5" />
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#contact');
              }}
              className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold uppercase bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-102 active:scale-98 transition-all duration-300 shadow-md shadow-indigo-600/10 border border-indigo-500"
            >
              Hire Me
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent hover:border-slate-700/50 transition-all duration-200 focus:outline-none"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden bg-[#0b0f19] border-b border-slate-800 overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2">
              {navItems.map((item) => {
                const isActive = activeSection === item.href.slice(1);
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.href);
                    }}
                    className={`block px-4 py-3 rounded-lg text-base font-semibold border-l-2 transition-all ${
                      isActive
                        ? 'bg-slate-800/40 text-indigo-400 border-indigo-500'
                        : 'text-slate-400 border-transparent hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
              
              {/* Appearance Mode inside mobile drawer */}
              <div className="pt-4 border-t border-slate-800/80">
                <div className="flex items-center justify-between px-4 pb-2">
                  <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">Appearance</span>
                  <button
                    onClick={toggleTheme}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/50 text-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="w-4.5 h-4.5 text-amber-500" />
                        Light Mode
                      </>
                    ) : (
                      <>
                        <Moon className="w-4.5 h-4.5 text-indigo-400" />
                        Dark Mode
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick links inside drawer */}
              <div className="pt-4 border-t border-slate-800/80">
                <p className="px-4 text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">Instant Actions</p>
                <div className="grid grid-cols-2 gap-3 px-4">
                  <a
                    href={PERSONAL_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all text-sm font-semibold"
                  >
                    <MessageSquare className="w-4 h-4" />
                    WhatsApp
                  </a>
                  <a
                    href={PERSONAL_INFO.gmailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all text-sm font-semibold"
                  >
                    <Mail className="w-4 h-4" />
                    Gmail
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
