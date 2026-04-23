import React, { useState } from 'react';
import { Package, ShieldCheck, MapPin, Clock, Thermometer, Activity, Search, X, FileText, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Shipment } from '../types';
import { Language, TRANSLATIONS } from '../translations';

interface ShipmentVaultProps {
  shipments: Shipment[];
  language: Language;
  theme: 'dark' | 'light';
}

export const ShipmentVault: React.FC<ShipmentVaultProps> = ({ shipments, language, theme }) => {
  const t = TRANSLATIONS[language];
  const [selectedLogShipment, setSelectedLogShipment] = useState<Shipment | null>(null);

  const mockLogs = [
    { time: "09:00:21", event: "Pulse Node Handshake Successful", status: "Nominal" },
    { time: "10:15:44", event: "Environmental Scan: Temp 4.2C", status: "Optimal" },
    { time: "11:30:12", event: "Humidity fluctuation detected (+2%)", status: "Warning" },
    { time: "13:45:55", event: "Encryption Mesh Re-verification", status: "Secure" },
    { time: "15:20:01", event: "Strategic Route Vector Confirmed", status: "Nominal" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between px-2">
        <div>
          <h2 className={`font-serif italic text-3xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.vaultTitle}</h2>
          <p className="text-xs opacity-60 uppercase tracking-widest mt-1">{t.vaultSubtitle}</p>
        </div>
        <div className="flex items-center gap-4 bg-white/5 border border-dash-line px-4 py-2">
           <Search size={16} className="opacity-30" />
           <input 
             placeholder={t.searchArchive} 
             className="bg-transparent border-none outline-none text-xs font-black uppercase tracking-widest w-40"
           />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {shipments.map((shipment) => (
          <motion.div 
            key={shipment.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 border border-dash-line relative group hover:border-blue-600 transition-colors ${
              theme === 'dark' ? 'bg-slate-900/50' : 'bg-white shadow-sm'
            }`}
          >
            <div className="flex justify-between items-start mb-6">
              <div className="w-10 h-10 bg-blue-600/10 text-blue-600 flex items-center justify-center rounded-sm">
                <Package size={24} />
              </div>
              <span className="text-[10px] font-black opacity-30 tracking-[0.2em]">{shipment.id}</span>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className={`font-black text-lg uppercase tracking-tight leading-none mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.type}</h3>
                <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest">{shipment.origin} → {shipment.destination}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-dash-line">
                <div className="flex items-center gap-2">
                   <Thermometer size={14} className="opacity-30" />
                   <div className="flex flex-col">
                     <span className="text-[8px] uppercase opacity-40 font-black">Thermal</span>
                     <span className={`text-xs font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.temp}°C</span>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <Activity size={14} className="opacity-30" />
                   <div className="flex flex-col">
                     <span className="text-[8px] uppercase opacity-40 font-black">Shock</span>
                     <span className={`text-xs font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.shock}G</span>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <Clock size={14} className="opacity-30" />
                   <div className="flex flex-col">
                     <span className="text-[8px] uppercase opacity-40 font-black">Status</span>
                     <span className={`text-xs font-black uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.status}</span>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   <ShieldCheck size={14} className="opacity-30 text-green-600" />
                   <div className="flex flex-col">
                     <span className="text-[8px] uppercase opacity-40 font-black">Integrity</span>
                     <span className="text-xs font-black text-green-600 uppercase">Secure</span>
                   </div>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em]">Planned Trajectory</p>
                  <p className={`text-[10px] font-medium opacity-70 truncate ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{shipment.route.join(' → ')}</p>
                </div>
                
                <div className="space-y-1">
                  <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em]">Current Pulse Node</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="text-blue-600" />
                      <span className={`text-[11px] font-bold uppercase ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{shipment.currentLocation.city}</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-40">[{shipment.currentLocation.lat.toFixed(2)}, {shipment.currentLocation.lng.toFixed(2)}]</span>
                  </div>
                </div>

                <div className="flex gap-2">
                   <div className={`flex-1 p-2 border border-dash-line ${theme === 'dark' ? 'bg-slate-800/20' : 'bg-slate-50'}`}>
                      <p className="text-[8px] font-black opacity-30 uppercase">Humidity</p>
                      <p className={`text-xs font-black ${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'}`}>{shipment.telemetry.humidity}%</p>
                   </div>
                   <div className={`flex-1 p-2 border border-dash-line ${theme === 'dark' ? 'bg-slate-800/20' : 'bg-slate-50'}`}>
                      <p className="text-[8px] font-black opacity-30 uppercase">Shock Max</p>
                      <p className={`text-xs font-black ${theme === 'dark' ? 'text-slate-300' : 'text-slate-900'}`}>{shipment.limits.maxShock}G</p>
                   </div>
                </div>
              </div>

              <button 
                onClick={() => setSelectedLogShipment(shipment)}
                className="w-full py-3 mt-4 border border-blue-600/30 text-blue-600 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-blue-600 hover:text-white transition-all focus:outline-none"
              >
                {t.accessLog}
              </button>
            </div>

            {/* Decorative Grid Overlay */}
            <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none opacity-[0.05] overflow-hidden">
               <div className="w-full h-full bg-[radial-gradient(#2563eb_1px,transparent_1px)] bg-[size:8px_8px]" />
            </div>
          </motion.div>
        ))}

        {/* Empty Legacy Slots */}
        {[1,2,3].map(i => (
          <div key={i} className={`p-6 border border-dash-line border-dashed flex flex-col items-center justify-center opacity-10 gap-4 min-h-[300px] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
             <Package size={48} />
             <span className="text-[10px] font-black uppercase tracking-[0.5em]">{t.gridNodes}</span>
          </div>
        ))}
      </div>

      {/* Log Modal */}
      <AnimatePresence>
        {selectedLogShipment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLogShipment(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`relative w-full max-w-2xl border border-dash-line shadow-2xl p-0 overflow-hidden ${
                theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'
              }`}
            >
              <div className="p-6 border-b border-dash-line flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <Database size={20} className="text-blue-600" />
                   <div>
                     <h3 className="font-black text-sm uppercase tracking-widest">{selectedLogShipment.id} - {t.archiveAccessLog}</h3>
                     <p className="text-[10px] font-bold opacity-40 uppercase">Encryption: L3 Neural Hash</p>
                   </div>
                </div>
                <button 
                  onClick={() => setSelectedLogShipment(null)}
                  className="hover:rotate-90 transition-transform focus:outline-none"
                >
                  <X />
                </button>
              </div>

              <div className="p-8 max-h-[60vh] overflow-y-auto font-mono text-[11px] space-y-6">
                <div className="space-y-4">
                   <p className="flex items-center gap-2 text-blue-600 font-bold opacity-100">
                     <FileText size={14} /> {t.initializingDPI}
                   </p>
                   {mockLogs.map((log, i) => (
                     <div key={i} className="flex gap-6 border-l-2 border-blue-600/20 pl-4 py-1 hover:border-blue-600 transition-colors group">
                       <span className="opacity-30 shrink-0 font-black tracking-widest">{log.time}</span>
                       <span className="flex-1 opacity-70 group-hover:opacity-100 transition-opacity uppercase">{log.event}</span>
                       <span className={`font-black text-[9px] px-2 py-0.5 rounded-sm ${
                         log.status === 'Warning' ? 'bg-orange-500/20 text-orange-500' : 'bg-green-600/20 text-green-600'
                       }`}>
                         {log.status}
                       </span>
                     </div>
                   ))}
                </div>

                <div className={`p-4 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-50'}`}>
                   <p className="text-blue-600 mb-2 font-black italic uppercase tracking-[0.2em]">{t.summaryDiagnostics}</p>
                   <div className="grid grid-cols-2 gap-y-2 opacity-70">
                     <p>{t.pulseConsistency}:</p>
                     <p className="text-right text-green-600 font-black">99.98%</p>
                     <p>{t.latencyJitter}:</p>
                     <p className="text-right">0.02ms</p>
                     <p>{t.hardwareIntegrity}:</p>
                     <p className="text-right text-green-600 font-black">STABLE</p>
                   </div>
                </div>
              </div>

              <div className="p-6 bg-blue-600/5 flex justify-end">
                <button 
                  onClick={() => setSelectedLogShipment(null)}
                  className="px-6 py-2 bg-blue-600 text-white font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 focus:outline-none"
                >
                  {t.closeStream}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
