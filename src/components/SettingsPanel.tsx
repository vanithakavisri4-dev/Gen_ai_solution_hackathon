import React, { useState } from 'react';
import { Moon, Sun, Zap, Globe, Save } from 'lucide-react';
import { motion } from 'motion/react';
import { Language, TRANSLATIONS } from '../translations';

interface SettingsPanelProps {
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ theme, setTheme, language, setLanguage }) => {
  const [speed, setSpeed] = useState<'slow' | 'medium' | 'fast'>('fast');
  const [autoHeal, setAutoHeal] = useState(true);

  const t = TRANSLATIONS[language];

  return (
    <div className="max-w-4xl mx-auto space-y-10 py-10">
      <div className="border-b border-dash-line pb-6">
        <h2 className="text-3xl font-black text-blue-600 tracking-tighter uppercase">{t.settingsTitle}</h2>
        <p className="text-xs opacity-50 uppercase tracking-[0.3em] mt-2">{t.settingsSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Appearance Control */}
        <section className={`space-y-4 p-6 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-white shadow-sm'}`}>
           <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-purple-600/20 text-purple-600 rounded-sm">
               <Sun size={20} />
             </div>
             <h3 className="font-bold uppercase tracking-widest text-sm">{t.appearance}</h3>
           </div>
           
           <div className="space-y-6">
             <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold opacity-60">{t.luminescence}</span>
                <div className={`flex p-1 border border-dash-line ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}`}>
                   <button 
                     onClick={() => setTheme('light')}
                     className={`px-4 py-2 flex items-center gap-2 text-[10px] font-black uppercase transition-all ${theme === 'light' ? 'bg-blue-600 text-white' : 'opacity-40 hover:opacity-100'}`}
                   >
                     <Sun size={12} /> Photon
                   </button>
                   <button 
                     onClick={() => setTheme('dark')}
                     className={`px-4 py-2 flex items-center gap-2 text-[10px] font-black uppercase transition-all ${theme === 'dark' ? 'bg-purple-600 text-white' : 'opacity-40 hover:opacity-100'}`}
                   >
                     <Moon size={12} /> Void
                   </button>
                </div>
             </div>

             <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold opacity-60">{t.lexicon}</span>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className={`border border-dash-line px-4 py-2 text-[10px] font-black uppercase focus:border-blue-600 outline-none ${theme === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}
                >
                   <option value="en">English (Neural Standard)</option>
                   <option value="es">Español (ES)</option>
                   <option value="zh">Mandarin (ZH)</option>
                   <option value="jp">Japanese (JP)</option>
                </select>
             </div>
           </div>
        </section>

        {/* Tactical Control */}
        <section className={`space-y-4 p-6 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-white shadow-sm'}`}>
           <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-blue-600/20 text-blue-600 rounded-sm">
               <Zap size={20} />
             </div>
             <h3 className="font-bold uppercase tracking-widest text-sm">{t.tactical}</h3>
           </div>

           <div className="space-y-6">
             <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold opacity-60">{t.velocity}</span>
                <div className={`flex p-1 border border-dash-line ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'}`}>
                   {(['slow', 'medium', 'fast'] as const).map((s) => (
                     <button 
                       key={s}
                       onClick={() => setSpeed(s)}
                       className={`px-3 py-2 text-[9px] font-black uppercase transition-all ${speed === s ? (theme === 'dark' ? 'bg-white text-slate-900' : 'bg-blue-600 text-white') : 'opacity-40 hover:opacity-100'}`}
                     >
                       {s}
                     </button>
                   ))}
                </div>
             </div>

             <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold opacity-60">{t.autonomy}</span>
                <button 
                   onClick={() => setAutoHeal(!autoHeal)}
                   className={`w-12 h-6 rounded-full relative transition-colors ${autoHeal ? 'bg-green-600' : 'bg-slate-300'}`}
                >
                  <motion.div 
                    animate={{ x: autoHeal ? 24 : 4 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </button>
             </div>
           </div>
        </section>
      </div>

      <div className="flex justify-end pt-10">
        <button className="flex items-center gap-3 bg-blue-600 text-white px-8 py-4 font-black uppercase tracking-[0.3em] text-xs hover:bg-blue-700 transition-all">
          <Save size={16} /> {t.syncParams}
        </button>
      </div>

      <div className="pt-20 opacity-20 flex justify-center grayscale">
         <Globe size={48} className="animate-spin-slow" />
      </div>
    </div>
  );
};
