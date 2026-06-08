/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ReactNode } from 'react';
import { motion } from 'motion/react';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Experience from './components/Experience';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import AntigravityBackground from './components/AntigravityBackground';

function Scroll3DPageWrapper({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        rotateX: 15, 
        y: 50, 
        transformPerspective: 1200 
      }}
      whileInView={{ 
        opacity: 1, 
        rotateX: 0, 
        y: 0 
      }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ 
        type: "spring",
        stiffness: 75,
        damping: 18,
        mass: 0.9
      }}
      style={{
        transformStyle: "preserve-3d",
        perspective: "1200px"
      }}
      className="relative z-10 w-full"
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('theme');
      return (saved === 'light' || saved === 'dark') ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('light');
    } else {
      root.classList.remove('light');
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const sections = ['home', 'about', 'projects', 'experience', 'faq', 'contact'];
    
    const handleScrollIntersection = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -60% 0px', // Trigger active section when it is near center
      threshold: 0,
    };

    const observer = new IntersectionObserver(handleScrollIntersection, observerOptions);

    sections.forEach((sectionId) => {
      const element = document.getElementById(sectionId);
      if (element) {
        observer.observe(element);
      }
    });

    return () => {
      sections.forEach((sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
          observer.unobserve(element);
        }
      });
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#070a13] text-slate-100 flex flex-col font-sans transition-colors duration-300 selection:bg-indigo-500/30 selection:text-white relative overflow-hidden">
      {/* Interactive Anti-gravity Background Overlay */}
      <AntigravityBackground />

      {/* Scrollable layout components */}
      <Header activeSection={activeSection} theme={theme} toggleTheme={toggleTheme} />
      
      <main className="flex-grow relative z-10">
        <Scroll3DPageWrapper>
          <Hero />
        </Scroll3DPageWrapper>
        
        <Scroll3DPageWrapper>
          <About />
        </Scroll3DPageWrapper>
        
        <Scroll3DPageWrapper>
          <Projects />
        </Scroll3DPageWrapper>
        
        <Scroll3DPageWrapper>
          <Experience />
        </Scroll3DPageWrapper>
        
        <Scroll3DPageWrapper>
          <FAQ />
        </Scroll3DPageWrapper>
        
        <Scroll3DPageWrapper>
          <Contact />
        </Scroll3DPageWrapper>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
}

