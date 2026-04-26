/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Package, Search, BarChart3, Settings, LogOut, Menu, Map as MapIcon, List, Wand2, Activity, Download, Loader2, Bell, Zap, Cpu, Layout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { MOCK_SHIPMENTS } from './constants';
import { ShipmentListItem } from './components/ShipmentListItem';
import { MapView } from './components/MapView';
import { AutoHealPanel } from './components/AutoHealPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { ShipmentVault } from './components/ShipmentVault';
import { Slideshow } from './components/Slideshow';
import { Shipment, NeuralAlert } from './types';
import { Language, TRANSLATIONS } from './translations';

export default function App() {
  const [viewMode, setViewMode] = useState<'list' | 'map' | 'autoheal' | 'settings' | 'shipments' | 'search'>('list');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [language, setLanguage] = useState<Language>('en');
  const [shipments, setShipments] = useState<Shipment[]>(MOCK_SHIPMENTS);
  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'stability'>('all');
  const [showReport, setShowReport] = useState(false);
  const [showSlides, setShowSlides] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [neuralAlerts, setNeuralAlerts] = useState<NeuralAlert[]>([]);
  const reportRef = useRef<HTMLDivElement>(null);

  // Neural Feed Logic
  useEffect(() => {
    const messages = [
      "Mesh synchronization at 99.8% across EMEA nodes.",
      "Detected anomalous vibration pattern in North Atlantic sensor hub.",
      "Predictive thermal shift expected in Nairobi sector ( +1.2°C ).",
      "Reroute protocol optimized for SHIP-773-ML delivery window.",
      "Orbital relay handoff successful for APAC telemetry stream.",
      "Local node density increased in Berlin Med-Hub quadrant."
    ];
    
    const levels: NeuralAlert['level'][] = ['info', 'info', 'warning', 'alert'];
    const sources = ['Mesh-Core', 'Geo-7', 'AI-Pulse', 'Relay-Alpha'];

    const interval = setInterval(() => {
      const newAlert: NeuralAlert = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        level: levels[Math.floor(Math.random() * levels.length)],
        source: sources[Math.floor(Math.random() * sources.length)],
        message: messages[Math.floor(Math.random() * messages.length)]
      };
      setNeuralAlerts(prev => [newAlert, ...prev].slice(0, 4));
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  const handleDownloadReport = async () => {
    if (!reportRef.current) return;
    
    setIsDownloading(true);
    // Brief delay to ensure everything is settled (especially dynamic charts)
    await new Promise(resolve => setTimeout(resolve, 600));

    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: theme === 'dark' ? '#020617' : '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          const reportElement = clonedDoc.querySelector('#protocol-report-content') || clonedDoc.body;
          // Recursively find and fix styles that might use modern CSS color functions unsupported by html2canvas
          const allElements = reportElement.querySelectorAll('*');
          allElements.forEach((el) => {
             const htmlEl = el as HTMLElement;
             const style = window.getComputedStyle(htmlEl);
             
             ['color', 'backgroundColor', 'borderColor', 'fill', 'stroke'].forEach(prop => {
                const val = (style as any)[prop];
                if (val && (val.includes('oklch') || val.includes('oklab') || val.includes('var(--'))) {
                   // Force safe values for known protocol report colors
                   if (htmlEl.tagName === 'H2' || htmlEl.tagName === 'P' || htmlEl.classList.contains('text-white')) {
                      htmlEl.style[prop as any] = '#ffffff';
                   } else if (val.includes('0.511')) { // Tailwind blue-600 logic
                      htmlEl.style[prop as any] = '#2563eb';
                   } else if (val.includes('0.623')) { // Tailwind blue-500
                      htmlEl.style[prop as any] = '#3b82f6';
                   } else {
                      // Generic fallback to theme-aware basics
                      htmlEl.style[prop as any] = theme === 'dark' ? '#ffffff' : '#0f172a';
                   }
                }
             });
          });
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      // Basic split if content is too long, or scale to fit
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, Math.min(pdfHeight, pdf.internal.pageSize.getHeight()));
      pdf.save(`PROTOCOL_REPORT_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF Generation failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const t = TRANSLATIONS[language];

  const filteredShipments = shipments.filter(s => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'critical') return s.status === 'Critical' || s.status === 'Delayed';
    if (activeFilter === 'stability') {
      // Logic for stability: temp variation or high risk
      return s.telemetry.temp > s.limits.maxTemp || s.telemetry.temp < s.limits.minTemp || s.telemetry.shock > (s.limits.maxShock * 0.8);
    }
    return true;
  });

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
          <NavItem icon={<Layout size={20} />} label="Pitch Deck" active={showSlides} onClick={() => setShowSlides(true)} theme={theme} />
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
              <KPICard label={t.kpiViolations} value="02" trend="CRITICAL" alert theme={theme} onClick={() => { setViewMode('list'); setActiveFilter('critical'); }} />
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
                     <FilterBadge 
                        label={t.critical} 
                        count={shipments.filter(s => s.status === 'Critical' || s.status === 'Delayed').length} 
                        active={activeFilter === 'critical'} 
                        onClick={() => setActiveFilter('critical')}
                        theme={theme} 
                     />
                     <FilterBadge 
                        label={t.stability} 
                        count={shipments.filter(s => s.telemetry.temp > s.limits.maxTemp || s.telemetry.temp < s.limits.minTemp || s.telemetry.shock > (s.limits.maxShock * 0.8)).length} 
                        active={activeFilter === 'stability'}
                        onClick={() => setActiveFilter('stability')}
                        theme={theme} 
                     />
                     <FilterBadge 
                        label={t.allSystems} 
                        count={84} 
                        active={activeFilter === 'all'}
                        onClick={() => setActiveFilter('all')}
                        theme={theme} 
                     />
                  </div>
                </div>

                {/* Showcase / Diagnostics Area */}
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  key={activeFilter}
                  className={`p-6 border border-dash-line border-dashed ${theme === 'dark' ? 'bg-blue-600/5' : 'bg-blue-50'}`}
                >
                  <div className="flex flex-col lg:flex-row items-stretch gap-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="p-3 bg-blue-600 text-white rounded shadow-lg shadow-blue-600/20">
                        {activeFilter === 'stability' ? <Activity size={24} /> : <BarChart3 size={24} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className={`font-black uppercase text-sm tracking-widest ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                            {activeFilter === 'critical' ? 'CRITICAL VECTOR ANALYSIS' : activeFilter === 'stability' ? 'STABILITY INTEGRITY REPORT' : 'GLOBAL MESH DIAGNOSTICS'}
                          </h3>
                          <span className="text-[10px] font-mono opacity-40">REF: SYNC-772-{activeFilter.toUpperCase()}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12">
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <p className="text-[9px] uppercase font-black opacity-40">Status Code</p>
                              <p className={`text-xs font-bold ${activeFilter === 'critical' ? 'text-red-500' : 'text-emerald-500'}`}>
                                {activeFilter === 'critical' ? 'IMMEDIATE_ACTION_REQUIRED' : 'NOMINAL_OPERATIONS'}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[9px] uppercase font-black opacity-40">Issue Count</p>
                              <p className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                {activeFilter === 'all' ? '02 Anomalies in 84 Nodes' : filteredShipments.length + ' Active Markers'}
                              </p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-[9px] uppercase font-black opacity-40">System Confidence</p>
                              <p className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                                {activeFilter === 'critical' ? '98.2% (HEALING ACTIVE)' : '99.9% (STABLE)'}
                              </p>
                            </div>
                          </div>

                          {activeFilter === 'all' ? (
                            <div className="space-y-3">
                               <p className="text-[9px] uppercase font-black opacity-40 mb-2">Network Topology Mesh (84 Nodes)</p>
                               <div className="grid grid-cols-12 gap-1 px-1">
                                  {Array.from({ length: 84 }).map((_, i) => (
                                    <motion.div 
                                      key={i}
                                      className={`w-1.5 h-1.5 rounded-full ${i % 15 === 0 && i !== 0 ? 'bg-red-500/80 animate-pulse' : 'bg-emerald-500/30'}`}
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      transition={{ delay: i * 0.005 }}
                                    />
                                  ))}
                               </div>
                               <p className="text-[8px] italic opacity-30 mt-2 tracking-tighter">Real-time status of independent pulse sensors globally</p>
                            </div>
                          ) : (
                            <div className="space-y-4">
                               <div className="flex items-center gap-2 mb-2">
                                  <Cpu size={12} className="text-blue-500 animate-pulse" />
                                  <p className="text-[9px] uppercase font-black opacity-40 mb-0">Neural Intelligence Stream</p>
                               </div>
                               <div className="space-y-2 max-h-[120px] overflow-hidden">
                                  <AnimatePresence mode="popLayout">
                                     {neuralAlerts.map((alert) => (
                                        <motion.div 
                                           key={alert.id}
                                           initial={{ opacity: 0, x: -10 }}
                                           animate={{ opacity: 1, x: 0 }}
                                           exit={{ opacity: 0, x: 10 }}
                                           className={`p-2 border-l-2 text-[9px] flex gap-2 items-center backdrop-blur-sm ${
                                              alert.level === 'alert' ? 'border-red-500 bg-red-500/5' : 
                                              alert.level === 'warning' ? 'border-amber-500 bg-amber-500/5' : 
                                              'border-blue-500 bg-blue-500/5'
                                           }`}
                                        >
                                           <span className="opacity-40 font-mono shrink-0">{alert.timestamp}</span>
                                           <span className={`font-black uppercase shrink-0 ${
                                              alert.level === 'alert' ? 'text-red-500' : 
                                              alert.level === 'warning' ? 'text-amber-500' : 
                                              'text-blue-500'
                                           }`}>[{alert.source}]</span>
                                           <span className="truncate opacity-80">{alert.message}</span>
                                        </motion.div>
                                     ))}
                                  </AnimatePresence>
                               </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {(activeFilter === 'stability' || activeFilter === 'critical') && (
                      <div className="w-full lg:w-48 h-40 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={[
                            { subject: 'Temp', A: activeFilter === 'critical' ? 40 : 120, full: 150 },
                            { subject: 'Latency', A: activeFilter === 'critical' ? 130 : 110, full: 150 },
                            { subject: 'Shock', A: activeFilter === 'critical' ? 60 : 140, full: 150 },
                            { subject: 'Mesh', A: 120, full: 150 },
                            { subject: 'Auth', A: 150, full: 150 },
                          ]}>
                            <PolarGrid stroke={theme === 'dark' ? '#ffffff20' : '#00000020'} />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fontWeight: 800, fill: theme === 'dark' ? '#ffffff60' : '#00000060' }} />
                            <Radar
                              name="Status"
                              dataKey="A"
                              stroke={activeFilter === 'critical' ? '#ef4444' : '#3b82f6'}
                              fill={activeFilter === 'critical' ? '#ef4444' : '#3b82f6'}
                              fillOpacity={0.6}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </motion.div>

                <div className="border-t-2 border-dash-line bg-white/10 backdrop-blur-sm">
                  <div className="data-row bg-dash-ink/5 border-b-2 border-dash-line">
                    <span className="col-header p-0 border-b-0">{t.idNode}</span>
                    <span className="col-header p-0 border-b-0">{t.classification}</span>
                    <span className="col-header p-0 border-b-0">{t.geoCoords}</span>
                    <span className="col-header p-0 border-b-0">{t.telemetryPulse}</span>
                    <span className="col-header p-0 border-b-0 text-right">{t.riskScore}</span>
                  </div>
                  
                  <div className="divide-y divide-dash-line">
                    {filteredShipments.map((shipment) => (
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
              <AutoHealPanel 
                language={language} 
                shipments={shipments} 
                theme={theme} 
                onUpdateShipment={updateShipment} 
                onNavigate={() => setViewMode('list')}
              />
            ) : viewMode === 'settings' ? (
              /* Global Settings Mode */
              <SettingsPanel theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} />
            ) : viewMode === 'shipments' ? (
              /* Shipment Vault */
              <ShipmentVault shipments={shipments} language={language} theme={theme} />
            ) : viewMode === 'search' ? (
              /* Technical Manifest / System Intelligence View */
              <div className="space-y-8">
                <div className="flex items-end justify-between px-2">
                  <div>
                    <h2 className={`font-serif italic text-2xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>System Intelligence Manifest</h2>
                    <p className="text-xs opacity-60 uppercase tracking-widest mt-1">Agentic AI Architecture & Core Diagnostics</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className={`p-8 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-900/5'}`}>
                      <div className="flex items-center gap-3 mb-6">
                         <Cpu className="text-blue-500" size={24} />
                         <h3 className="font-black uppercase text-sm tracking-widest">Neural Infrastructure</h3>
                      </div>
                      <div className="space-y-6">
                         <ManifestItem label="Core Model" value="Gemini 1.5 Flash (Optimized)" desc="Low-latency token processing for real-time logistical rerouting." />
                         <ManifestItem label="Mesh Logic" value="Agentic Reasoning Engine" desc="Autonomous decision making with multi-vector risk evaluation." />
                         <ManifestItem label="System State" value="Fully Synchronized" desc="Zero-latency handoff between orbital relays and ground stations." />
                      </div>
                   </div>

                   <div className={`p-8 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-900/5'}`}>
                      <div className="flex items-center gap-3 mb-6">
                         <Zap className="text-neon-pink" size={24} />
                         <h3 className="font-black uppercase text-sm tracking-widest">Telemetry Metrics</h3>
                      </div>
                      <div className="space-y-4">
                         <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                               <AreaChart data={[
                                 { name: '0', val: 90 }, { name: '1', val: 95 }, { name: '2', val: 92 },
                                 { name: '3', val: 98 }, { name: '4', val: 96 }, { name: '5', val: 99 }
                               ]}>
                                 <Area type="monotone" dataKey="val" stroke="#f472b6" fill="#f472b620" />
                               </AreaChart>
                            </ResponsiveContainer>
                         </div>
                         <p className="text-[10px] opacity-40 font-mono text-center">AVERAGE SYSTEM CONFIDENCE: 98.4% OVER 168 HOURS</p>
                      </div>
                   </div>
                </div>

                <div className={`p-12 border-2 border-dashed border-dash-line text-center ${theme === 'dark' ? 'bg-blue-600/5' : 'bg-blue-50'}`}>
                   <p className="text-[10px] uppercase font-black tracking-[0.4em] opacity-40 mb-4">Technical Alignment Manifest</p>
                   <div className="flex flex-wrap justify-center gap-12">
                      <TechBadge label="Cloud Run" desc="Serverless Scale" />
                      <TechBadge label="React 18" desc="Virtual DOM" />
                      <TechBadge label="Vite" desc="HMR Optimized" />
                      <TechBadge label="Framer Motion" desc="Neural Animation" />
                      <TechBadge label="Lucide" desc="Vector Logic" />
                   </div>
                </div>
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

                <button 
                  onClick={() => setShowReport(true)}
                  className="w-full py-3 mt-8 border border-dash-bg/40 hover:bg-dash-bg hover:text-dash-ink transition-colors uppercase text-[10px] font-bold tracking-widest"
                >
                  {t.generateReport}
                </button>
              </div>
            </div>

          </div>
        </section>
      </main>

      <AnimatePresence>
        {showSlides && (
          <Slideshow theme={theme} onClose={() => setShowSlides(false)} />
        )}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showReport && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowReport(false)}
              className="absolute inset-0 bg-dash-ink/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              style={{ backgroundColor: theme === 'dark' ? '#020617' : '#ffffff', color: theme === 'dark' ? '#ffffff' : '#0f172a' }}
              className={`relative w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border-2 border-white/20`}
            >
              <div id="protocol-report-content" ref={reportRef} className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                <div style={{ backgroundColor: '#2563eb' }} className="p-8 border-b border-white/10 flex justify-between items-center text-white shrink-0" data-report-container>
                  <div>
                    <h2 className="font-black uppercase tracking-[0.3em] text-lg" style={{ color: '#ffffff' }}>System Protocol Intelligence Report</h2>
                    <p className="text-[10px] opacity-70 font-mono mt-1 tracking-widest" style={{ color: '#ffffffcc' }}>TS-REPORT: {new Date().toISOString().split('T')[0]} // MESH-ID: 8092-ALPHA</p>
                  </div>
                  <button onClick={() => setShowReport(false)} className="hover:rotate-90 transition-transform p-2">
                    <LogOut size={24} />
                  </button>
                </div>

                <div className="p-12">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12" style={{ color: '#3b82f6' }}>
                     <div className="space-y-8">
                       <section className="space-y-3">
                          <p className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: '#2563eb' }}>01. Network Status</p>
                          <h3 className="text-2xl font-serif italic" style={{ color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}>Operational Efficiency</h3>
                          <p className={`opacity-60 text-sm leading-relaxed`} style={{ color: theme === 'dark' ? '#ffffff' : '#475569' }}>
                            The global logistics mesh is currently operating at 98.4% capacity. We have detected minor atmospheric perturbations in the North Atlantic corridor, affecting 12 pulse nodes.
                          </p>
                       </section>

                       <section className="space-y-4">
                          <p className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: '#2563eb' }}>02. Health Vector Analytics</p>
                          <div className="space-y-4">
                             {shipments.map(s => (
                               <div key={s.id} className="flex justify-between items-center border-b border-white/5 pb-2">
                                 <span className={`text-[11px] font-mono opacity-50`} style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>{s.id}</span>
                                 <span className={`text-[10px] font-black uppercase`} style={{ color: s.status === 'Critical' ? '#ef4444' : '#10b981' }}>{s.status}</span>
                               </div>
                             ))}
                          </div>
                       </section>
                     </div>

                     <div className="space-y-10">
                        <div className={`p-6 border`} style={{ borderColor: '#3b82f620', backgroundColor: theme === 'dark' ? '#ffffff05' : '#00000005' }}>
                           <p className="text-[10px] font-black uppercase opacity-40 mb-6 tracking-widest" style={{ color: theme === 'dark' ? '#ffffff60' : '#47556990' }}>Global Risk Distribution</p>
                           <div className="h-48">
                              <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                                  { subject: 'Transit', A: 120, full: 150 },
                                  { subject: 'Bio-Sync', A: 98, full: 150 },
                                  { subject: 'Shock', A: 86, full: 150 },
                                  { subject: 'Thermal', A: 130, full: 150 },
                                  { subject: 'Mesh', A: 110, full: 150 },
                                ]}>
                                  <PolarGrid stroke={theme === 'dark' ? "#334155" : "#e2e8f0"} />
                                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: theme === 'dark' ? '#94a3b8' : '#64748b' }} />
                                  <Radar dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                                </RadarChart>
                              </ResponsiveContainer>
                           </div>
                        </div>

                        <div className={`p-6 border`} style={{ borderColor: '#3b82f620', backgroundColor: theme === 'dark' ? '#ffffff05' : '#00000005' }}>
                           <p className="text-[10px] font-black uppercase opacity-40 mb-6 tracking-widest" style={{ color: theme === 'dark' ? '#ffffff60' : '#47556990' }}>Network Traffic Pulse (24h)</p>
                           <div className="h-40">
                              <ResponsiveContainer width="100%" height="100%">
                                 <AreaChart data={[
                                   { time: '00', val: 400 }, { time: '04', val: 300 }, { time: '08', val: 600 },
                                   { time: '12', val: 800 }, { time: '16', val: 500 }, { time: '20', val: 700 },
                                   { time: '24', val: 400 }
                                 ]}>
                                   <defs>
                                     <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                       <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                       <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                     </linearGradient>
                                   </defs>
                                   <Area type="monotone" dataKey="val" stroke="#3b82f6" fillOpacity={1} fill="url(#colorVal)" />
                                   <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff', border: 'none' }} />
                                 </AreaChart>
                              </ResponsiveContainer>
                           </div>
                        </div>

                        <div className="space-y-3">
                           <p className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: '#2563eb' }}>03. Strategic Insights</p>
                           <p className="text-xl font-serif italic" style={{ color: '#3b82f6' }}>Predicted Suez Congestion: 24%</p>
                           <p className={`opacity-60 text-sm leading-relaxed`} style={{ color: theme === 'dark' ? '#ffffff' : '#475569' }}>
                             Our AI models recommend pre-emptive rerouting for all Biological category shipments moving through the APAC corridor within 12 hours.
                           </p>
                        </div>
                     </div>
                   </div>
                </div>

                <div className="p-4 border-t border-white/10 text-center opacity-30 text-[9px] font-mono flex items-center justify-center gap-4 shrink-0 mt-auto" style={{ borderTopColor: '#ffffff10' }}>
                   <span style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>END OF PROTOCOL REPORT</span>
                   <span style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>//</span>
                   <span style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>ENCRYPTION: AES-256</span>
                   <span style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>//</span>
                   <span style={{ color: theme === 'dark' ? '#ffffff' : '#0f172a' }}>GEN-SYS: BORN_AI</span>
                </div>
              </div>

              <div className="p-6 backdrop-blur-sm border-t border-white/10 flex gap-4" style={{ backgroundColor: theme === 'dark' ? '#ffffff05' : '#00000005' }}>
                 <button 
                  onClick={handleDownloadReport}
                  disabled={isDownloading}
                  className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-[11px] tracking-[0.2em] shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                 >
                    {isDownloading ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        GENERATING SECURE LAYER...
                      </>
                    ) : (
                      <>
                        <Download size={18} />
                        Download Secure PDF
                      </>
                    )}
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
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

function KPICard({ label, value, trend, alert = false, impact = false, theme = 'dark', onClick }: { label: string, value: string, trend: string, alert?: boolean, impact?: boolean, theme?: 'dark' | 'light', onClick?: () => void }) {
  return (
    <div 
      className={`p-8 border-r border-b border-dash-line last:border-r relative overflow-hidden group ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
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

function FilterBadge({ label, count, active = false, theme = 'dark', onClick }: { label: string, count: number, active?: boolean, theme?: 'dark' | 'light', onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 text-[10px] uppercase font-black transition-all ${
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

function ManifestItem({ label, value, desc }: { label: string, value: string, desc: string }) {
  return (
    <div className="space-y-1">
       <p className="text-[10px] font-black uppercase text-blue-500 tracking-widest">{label}</p>
       <p className="text-sm font-black">{value}</p>
       <p className="text-xs opacity-50 font-medium">{desc}</p>
    </div>
  );
}

function TechBadge({ label, desc }: { label: string, desc: string }) {
  return (
    <div className="flex flex-col items-center">
       <span className="text-xs font-black uppercase tracking-tighter">{label}</span>
       <span className="text-[9px] opacity-40 uppercase font-mono">{desc}</span>
    </div>
  );
}
