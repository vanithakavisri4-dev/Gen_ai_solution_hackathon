import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, X, Layout, Target, Cpu, Layers, Image as ImageIcon, Zap, DollarSign, ExternalLink } from 'lucide-react';

interface Slide {
  title: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export function Slideshow({ onClose, theme }: { onClose: () => void, theme: 'light' | 'dark' }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      title: "Team Detail Manifest",
      icon: <Layout className="text-blue-500" />,
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded">
                <p className="text-[10px] uppercase opacity-50 font-black">Team Name</p>
                <p className="font-bold text-lg">WOMEN_WARRIOUS</p>
             </div>
             <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded">
                <p className="text-[10px] uppercase opacity-50 font-black">Team Leader</p>
                <p className="font-bold text-lg">KAVISRI S</p>
             </div>
          </div>
          <div className="space-y-2">
             <h4 className="text-sm font-black uppercase tracking-widest text-blue-500">Problem Statement</h4>
             <p className="text-lg font-serif italic leading-relaxed">
               "Millions of dollars in life-saving medicine and emergency food supplies are wasted annually due to 'silent' disruptions in cold-chain logistics."
             </p>
          </div>
        </div>
      )
    },
    {
      title: "The Perishable Pulse",
      icon: <Target className="text-neon-pink" />,
      content: (
        <div className="space-y-6">
           <p className="text-xl leading-relaxed font-medium">
             An AI-powered integrity monitoring system that monitors the <span className="text-blue-500 font-bold">"biological pulse"</span> of cargo.
           </p>
           <ul className="space-y-4">
              <li className="flex gap-4 items-start">
                 <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                 <p className="text-sm opacity-80">Real-time neural telemetry dashboard tracking thermal state and molecular saturation.</p>
              </li>
              <li className="flex gap-4 items-start">
                 <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                 <p className="text-sm opacity-80">Autonomous "Auto-Heal" recovery protocols powered by Gemini AI.</p>
              </li>
           </ul>
        </div>
      )
    },
    {
      title: "Strategic Opportunities",
      icon: <Cpu className="text-emerald-500" />,
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-black tracking-widest opacity-50">SDG Alignment</h4>
              <div className="flex flex-wrap gap-2">
                 <span className="px-2 py-1 bg-emerald-500/20 text-emerald-500 text-[9px] font-black uppercase rounded">Goal 2: Zero Hunger</span>
                 <span className="px-2 py-1 bg-blue-500/20 text-blue-500 text-[9px] font-black uppercase rounded">Goal 3: Health & Well-being</span>
                 <span className="px-2 py-1 bg-purple-500/20 text-purple-500 text-[9px] font-black uppercase rounded">Goal 9: Infrastructure</span>
              </div>
           </div>
           <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-black tracking-widest opacity-50">Unique Selling Point</h4>
              <p className="text-sm italic border-l-2 border-blue-500 pl-4 font-serif">
                "Agentic AI architecture that shifts logistics from reactive monitoring to autonomous 'healing' of the cargo's destiny."
              </p>
           </div>
        </div>
      )
    },
    {
      title: "Core Feature Engine",
      icon: <Layers className="text-amber-500" />,
      content: (
        <div className="grid grid-cols-2 gap-4">
           {[
             { title: "Neural Pulse", desc: "Live monitoring of thermal state & inertia vectors." },
             { title: "Auto-Heal", desc: "Disruption detection and optimized path synthesis." },
             { title: "Mesh Map", desc: "Global distribution with technical status overlays." },
             { title: "Vault", desc: "Deep-archive forensic log for compliance." }
           ].map((f, i) => (
             <div key={i} className="p-4 border border-dash-line bg-white/5">
                <p className="font-black uppercase text-[10px] mb-1">{f.title}</p>
                <p className="text-xs opacity-60 leading-tight">{f.desc}</p>
             </div>
           ))}
        </div>
      )
    },
    {
      title: "Tactical Infrastructure",
      icon: <Zap className="text-purple-500" />,
      content: (
        <div className="space-y-6">
           <div className="flex flex-wrap gap-4 justify-center">
              {['Gemini 1.5 Flash', 'React 18', 'Tailwind CSS', 'Framer Motion', 'Cloud Run'].map(t => (
                <span key={t} className="px-4 py-2 border border-dash-line font-mono text-xs uppercase tracking-widest">{t}</span>
              ))}
           </div>
           <div className="p-6 bg-blue-600/10 border-2 border-blue-600/20 rounded">
              <p className="text-sm font-black uppercase mb-3 tracking-widest italic text-center">Process Flow</p>
              <p className="text-[11px] text-center opacity-70 leading-relaxed">
                 SENSORS → GROUND RELAY → CLOUD RUN → GEMINI AI → PROTOCOL SYNTHESIS → USER INTERFACE
              </p>
           </div>
        </div>
      )
    },
    {
       title: "Financial Viability",
       icon: <DollarSign className="text-dollar-green" />,
       content: (
         <div className="space-y-8 text-center max-w-lg mx-auto">
            <h4 className="text-3xl font-serif italic">MVP Cost: $0.00</h4>
            <p className="text-sm opacity-60">
              By utilizing the Google Cloud Free Tier and Gemini AI limits, we've built a production-ready prototype with zero infrastructure overhead.
            </p>
            <div className="grid grid-cols-2 gap-4 text-left">
               <div className="p-3 border-l-2 border-emerald-500 bg-emerald-500/5">
                  <p className="text-[10px] font-black uppercase opacity-50">Future Dev</p>
                  <p className="text-xs">Drone Protocols & Blockchain Auditing</p>
               </div>
               <div className="p-3 border-l-2 border-emerald-500 bg-blue-500/5">
                  <p className="text-[10px] font-black uppercase opacity-50">IoT State</p>
                  <p className="text-xs">LTE Hardware Integration Ready</p>
               </div>
            </div>
         </div>
       )
    }
  ];

  const next = () => setCurrentSlide((s) => (s + 1) % slides.length);
  const prev = () => setCurrentSlide((s) => (s - 1 + slides.length) % slides.length);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-4 md:p-12 ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50'}`}
    >
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden font-mono text-[8vw] font-black leading-none uppercase">
        {slides[currentSlide].title} {slides[currentSlide].title}
      </div>

      <button 
        onClick={onClose}
        className="absolute top-8 right-8 p-3 hover:bg-white/10 rounded-full transition-colors z-[110]"
      >
        <X size={32} />
      </button>

      <div className="w-full max-w-4xl h-full flex flex-col items-center justify-center relative z-10">
        <div className="flex items-center gap-6 mb-12">
           <motion.div 
             key={currentSlide + '-icon'}
             initial={{ rotate: -20, opacity: 0 }}
             animate={{ rotate: 0, opacity: 1 }}
             className="p-4 bg-white/5 border border-dash-line rounded-2xl"
           >
              {React.cloneElement(slides[currentSlide].icon as React.ReactElement, { size: 48 })}
           </motion.div>
           <div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">Slide {currentSlide + 1} / {slides.length}</p>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">{slides[currentSlide].title}</h2>
           </div>
        </div>

        <div className="w-full flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className={`p-12 border-2 border-dash-line ${theme === 'dark' ? 'bg-white/5 shadow-2xl shadow-blue-500/5' : 'bg-white shadow-xl'} rounded-3xl min-h-[400px] flex flex-col justify-center`}
            >
              {slides[currentSlide].content}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex gap-4 mt-12 bg-white/5 p-2 rounded-full border border-dash-line">
           <button onClick={prev} className="p-4 hover:bg-white/10 rounded-full transition-all group">
              <ChevronLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
           </button>
           <div className="flex gap-2 items-center px-4">
              {slides.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all ${i === currentSlide ? 'w-8 bg-blue-500' : 'w-1.5 bg-white/20'}`} 
                />
              ))}
           </div>
           <button onClick={next} className="p-4 hover:bg-white/10 rounded-full transition-all group">
              <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>
    </motion.div>
  );
}
