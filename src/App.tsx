/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Package, Search, BarChart3, Settings, LogOut, Menu, Map as MapIcon, List, Wand2 } from 'lucide-react';
import { motion } from 'motion/react';
import { MOCK_SHIPMENTS } from './constants';
import { ShipmentListItem } from './components/ShipmentListItem';
import { MapView } from './components/MapView';
import { AutoHealPanel } from './components/AutoHealPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { ShipmentVault } from './components/ShipmentVault';
import { Shipment } from './types';
import { Language, TRANSLATIONS } from './translations';

export default function App() {
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'autoheal' | 'settings' | 'shipments' | 'search'>('list');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [language, setLanguage] = useState<Language>('en');
  const [shipments, setShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);

  const t = TRANSLATIONS[language];

  const handleShipmentSelect = (shipment: Shipment) => {
    setViewMode('list');
    setTimeout(() => {
      const element = document.getElementById(`shipment-${shipment.id}`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
  };

  const updateShipment = (id: string, updates: Partial<Shipment>) => {
    setShipments(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${
      theme === 'dark' 
        ? 'text-dash-ink bg-dash-bg' 
        : 'text-slate-900 bg-slate-50'
    } selection:bg-neon-pink selection:text-white`}>
      {/* Sidebar Rail - Fixed */}
      <aside className={`w-16 md:w-64 border-r border-dash-line flex flex-col items-center py-8 gap-12 sticky top-0 h-screen backdrop-blur-md z-30 ${
        theme === 'dark' ? 'bg-slate-950/50' : 'bg-slate-200/50'
      }`}>
        <div 
          onClick={() => setViewMode('list')}
          className="w-12 h-12 bg-blue-600 text-white flex items-center justify-center rounded-lg font-black text-2xl rotate-3 hover:rotate-0 transition-transform cursor-pointer shadow-sm"
        >
          N
        </div>
        
        <nav className="flex flex-col gap-6 flex-1 w-full px-4">
          <NavItem icon={<BarChart3 size={20} />} label={t.analytics} active={viewMode === 'list'} onClick={() => setViewMode('list')} theme={theme} />
          <NavItem icon={<MapIcon size={20} />} label={t.mesh} active={viewMode === 'map'} onClick={() => setViewMode('map')} theme={theme} />
          <NavItem icon={<Wand2 size={20} />} label={t.autoheal} active={viewMode === 'autoheal'} onClick={() => setViewMode('autoheal')} theme={theme} />
          <NavItem icon={<Package size={20} />} label={t.vault} active={viewMode === 'shipments'} onClick={() => setViewMode('shipments')} theme={theme} />
          <NavItem icon={<Search size={20} />} label={t.scan} active={viewMode === 'search'} onClick={() => setViewMode('search')} theme={theme} />
          <NavItem icon={<Settings size={20} />} label={t.settings} active={viewMode === 'settings'} onClick={() => setViewMode('settings')} theme={theme} />
        </nav>

        <div className="flex flex-col gap-4 mb-4">
           <NavItem icon={<LogOut size={20} />} label={t.terminate} />
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col">
        {/* Header Rail */}
        <header className={`h-16 border-b border-dash-line flex items-center justify-between px-8 backdrop-blur-xl z-50 sticky top-0 ${
          theme === 'dark' ? 'bg-slate-900/80' : 'bg-slate-100/80'
        }`}>
          <div className="flex items-center gap-4">
            <h1 className={`font-black text-2xl tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.title}</h1>
            <span className="text-[10px] text-neon-pink font-black uppercase tracking-[0.2em] bg-neon-pink/10 px-3 py-1 rounded-full border border-neon-pink/20">{t.activeLink}</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex gap-10 text-[10px] uppercase font-black tracking-widest">
              <div className="flex flex-col">
                <span className="opacity-40 mb-1">{t.systemCore}</span>
                <span className="text-emerald-400 flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" /> ONLINE
                </span>
              </div>
              <div className="flex flex-col">
                <span className="opacity-40 mb-1">{t.gridNodes}</span>
                <span className={theme === 'dark' ? 'text-white' : 'text-slate-900'}>2,481 Units</span>
              </div>
              <div className="flex flex-col">
                <span className="opacity-40 mb-1">{t.latency}</span>
                <span className="text-neon-cyan">4.2ms</span>
              </div>
            </div>
            <button className="md:hidden text-white">
              <Menu size={24} />
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <section className="p-8 pb-20">
          <div className="max-w-6xl mx-auto space-y-12">
            
            {/* KPI Cluster */}
            <div className={`grid grid-cols-1 md:grid-cols-5 border-t border-l ${theme === 'dark' ? 'border-white/10' : 'border-slate-300'}`}>
              <KPICard label={t.kpiValue} value="$4.8M" trend="+12%" theme={theme} />
              <KPICard label={t.kpiViolations} value="03" trend="CRITICAL" alert theme={theme} />
              <KPICard label={t.kpiTransit} value="14.2h" trend="-0.4h" theme={theme} />
              <KPICard label={t.kpiEfficiency} value="98.2%" trend="+2.1%" theme={theme} />
              <KPICard label={t.kpiSocialImpact} value="967" trend="SAVED" impact theme={theme} />
            </div>

            {/* Social Good Header Section */}
            <div className={`p-8 border-l-4 border-emerald-500 relative overflow-hidden ${theme === 'dark' ? 'bg-emerald-500/5' : 'bg-emerald-50'}`}>
               <div className="relative z-10">
                 <h2 className={`font-black text-xl uppercase tracking-tighter flex items-center gap-3 ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    {t.socialGoodSubtitle}
                 </h2>
                 <p className={`text-sm mt-1 opacity-70 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                   {t.socialGoodDescription}
                 </p>
                 <div className="flex gap-8 mt-6">
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-black opacity-40">{t.batchesSaved}</span>
                      <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>12,842 <span className="text-emerald-500 text-xs text-normal whitespace-nowrap">+14% Growth</span></span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-black opacity-40">{t.wastePrevented}</span>
                      <span className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>142 Tons</span>
                    </div>
                 </div>
               </div>
               <div className="absolute right-0 top-0 bottom-0 w-64 opacity-5 rotate-12 pointer-events-none">
                  <Package size={200} />
               </div>
            </div>

            {/* Content Area Switcher */}
            {viewMode === 'list' ? (
              /* Shipment Grid Analysis */
              <div className="space-y-4">
                <div className="flex items-end justify-between px-2">
                  <div>
                    <h2 className={`font-serif italic text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.activeStreams}</h2>
                    <p className="text-xs opacity-60 uppercase tracking-widest mt-1">{t.monitoringSubtitle}</p>
                  </div>
                  <div className="flex gap-2">
                     <FilterBadge label={t.critical} count={1} active theme={theme} />
                     <FilterBadge label={t.stability} count={2} theme={theme} />
                     <FilterBadge label={t.allSystems} count={84} theme={theme} />
                  </div>
                </div>

                <div className="border-t-2 border-dash-line bg-white/10 backdrop-blur-sm">
                  <div className="data-row bg-dash-ink/5 border-b-2 border-dash-line">
                    <span className="col-header p-0 border-b-0">{t.idNode}</span>
                    <span className="col-header p-0 border-b-0">{t.classification}</span>
                    <span className="col-header p-0 border-b-0">{t.geoCoords}</span>
                    <span className="col-header p-0 border-b-0">{t.telemetryPulse}</span>
                    <span className="col-header p-0 border-b-0 text-right">{t.riskScore}</span>
                  </div>
                  
                  <div className="divide-y divide-dash-line">
                    {shipments.map((shipment) => (
                      <ShipmentListItem key={shipment.id} shipment={shipment} language={language} theme={theme} onUpdate={(updates) => updateShipment(shipment.id, updates)} />
                    ))}
                  </div>
                </div>
              </div>
            ) : viewMode === 'map' ? (
              /* Map View Mode */
              <div className="space-y-4">
                <div className="flex items-end justify-between px-2">
                  <div>
                    <h2 className={`font-serif italic text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.mesh}</h2>
                    <p className="text-xs opacity-60 uppercase tracking-widest mt-1">Geographic Distribution of Active Pulse Nodes</p>
                  </div>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`flex items-center gap-2 px-3 py-1 text-[10px] uppercase font-bold border border-dash-line ${
                      theme === 'dark' ? 'hover:bg-white/5 text-white' : 'hover:bg-slate-900/5 text-slate-900'
                    }`}
                  >
                    <List size={14} /> Back to Stream
                  </button>
                </div>
                <MapView onShipmentSelect={handleShipmentSelect} theme={theme} shipments={shipments} />
              </div>
            ) : viewMode === 'autoheal' ? (
              /* Auto-Heal Engine Mode */
              <AutoHealPanel language={language} shipments={shipments} theme={theme} onUpdateShipment={updateShipment} />
            ) : viewMode === 'settings' ? (
              /* Global Settings Mode */
              <SettingsPanel theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} />
            ) : viewMode === 'shipments' ? (
              /* Shipment Vault */
              <ShipmentVault shipments={shipments} language={language} theme={theme} />
            ) : viewMode === 'search' ? (
              /* Search Placeholder */
              <div className="h-[400px] flex flex-col items-center justify-center opacity-40 uppercase font-black tracking-[0.5em] text-center p-20 border border-dash-line border-dashed">
                <Search size={48} className="mb-6 animate-pulse" />
                Initializing Global Scan Protocol
              </div>
            ) : null}

            {/* System Narrative */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
              <div className="md:col-span-2 p-6 border border-dash-line space-y-4">
                 <h3 className={`font-serif italic text-lg border-b border-dash-line pb-2 mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.performanceLog}</h3>
                 <div className="space-y-3">
                   <LogEntry time="04:22:15" msg="XP-9012 entered Dubai Transit Hub. Temp fluctuation +/- 0.2C detected." />
                   <LogEntry time="04:15:02" msg="Regional Power Grid instability reported in Northern Nairobi Corridor." />
                   <LogEntry time="03:55:00" msg="XP-4432 rerouted via San Francisco Dedicated Medical Lane." />
                   <LogEntry time="01:20:11" msg="System-wide Integrity Check complete. 99.8% compliance across all pulse nodes." />
                 </div>
              </div>
              <div className="p-6 border border-dash-line bg-dash-ink text-dash-bg flex flex-col justify-between">
                <div>
                  <h3 className="font-serif italic text-lg border-b border-dash-bg/20 pb-2 mb-4">{t.pulseIntel}</h3>
                  <p className="text-sm italic opacity-80 leading-relaxed">
                    "AI predictive models suggest a 14% increase in humidity-related delays in the Atlantic corridor over the next 48 hours due to seasonal atmospheric shifts."
                  </p>
                </div>
                
                <div className="mt-6 pt-6 border-t border-white/10">
                   <h4 className="text-[10px] font-black uppercase text-blue-400 tracking-widest mb-2 flex items-center gap-2">
                     <Wand2 size={12} /> {t.techInsights}
                   </h4>
                   <div className="space-y-2 text-[9px] opacity-60 font-mono">
                      <p>• {t.techLLM}</p>
                      <p>• {t.techLogic}</p>
                      <p>• {t.techInfra}</p>
                   </div>
                </div>

                <button className="w-full py-3 mt-8 border border-dash-bg/40 hover:bg-dash-bg hover:text-dash-ink transition-colors uppercase text-[10px] font-bold tracking-widest">
                  {t.generateReport}
                </button>
              </div>
            </div>

          </div>
        </section>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick, theme = 'dark' }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void, theme?: 'dark' | 'light' }) {
  return (
    <div 
      className={`p-4 group relative cursor-pointer transition-all border border-transparent flex items-center gap-3 overflow-hidden ${
        active 
          ? 'bg-blue-600/10 text-blue-600 border-blue-600' 
          : theme === 'dark' 
            ? 'hover:bg-white/5 opacity-40 hover:opacity-100 hover:text-white'
            : 'hover:bg-slate-900/5 opacity-60 hover:opacity-100 text-slate-700 hover:text-slate-900'
      }`}
      onClick={onClick}
    >
      <div className={`transition-all duration-300 ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
        {icon}
      </div>
      <span className="hidden md:block font-black uppercase text-[11px] tracking-[0.2em]">{label}</span>
      
      {/* Indicator Bar */}
      {active && (
        <motion.div 
          layoutId="active-nav"
          className="absolute right-0 top-0 bottom-0 w-1 bg-blue-600"
        />
      )}
    </div>
  );
}

function KPICard({ label, value, trend, alert = false, impact = false, theme = 'dark' }: { label: string, value: string, trend: string, alert?: boolean, impact?: boolean, theme?: 'dark' | 'light' }) {
  return (
    <div className="p-8 border-r border-b border-dash-line last:border-r relative overflow-hidden group">
      <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      <p className="text-[10px] uppercase font-black opacity-40 tracking-[0.2em] mb-2">{label}</p>
      <div className="flex items-baseline gap-3 relative z-10">
        <span className={`text-4xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{value}</span>
        <span className={`text-[11px] font-black px-2 py-0.5 rounded-sm ${
          alert ? 'bg-red-600/20 text-red-600' : 
          impact ? 'bg-emerald-600/20 text-emerald-500' : 
          'bg-green-600/20 text-green-600'
        }`}>{trend}</span>
      </div>
    </div>
  );
}

function FilterBadge({ label, count, active = false, theme = 'dark' }: { label: string, count: number, active?: boolean, theme?: 'dark' | 'light' }) {
  return (
    <button className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black transition-all ${
      active 
        ? 'bg-blue-600 text-white' 
        : theme === 'dark'
          ? 'border border-dash-line hover:border-blue-600/50 text-white/60 hover:text-white'
          : 'border border-slate-300 hover:border-blue-600/50 text-slate-600 hover:text-slate-900'
    }`}>
      <span>{label}</span>
      <span className={`px-2 py-0.5 rounded-sm ${active ? 'bg-white/20' : theme === 'dark' ? 'bg-white/10' : 'bg-slate-900/10'}`}>{count}</span>
    </button>
  );
}

function LogEntry({ time, msg }: { time: string, msg: string }) {
  return (
    <div className="flex gap-4 items-start p-2 hover:bg-white/5 transition-colors border-l-2 border-transparent hover:border-neon-purple">
      <span className="font-mono text-[10px] text-neon-purple mt-0.5 shrink-0">{time}</span>
      <p className="text-[11px] font-medium leading-relaxed opacity-80">{msg}</p>
    </div>
  );
}
