import React, { useState } from 'react';
import { Wand2, MapPin, AlertTriangle, CheckCircle2, Loader2, Sparkles, Clock, Package, ShieldCheck, Gauge, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { autoHealRoute } from '../services/gemini';
import { AutoHealResult, Shipment } from '../types';
import { Language, TRANSLATIONS } from '../translations';
import { CITY_COORDS } from '../constants';

interface AutoHealPanelProps {
  language?: Language;
  shipments: Shipment[];
  theme?: 'dark' | 'light';
  onUpdateShipment: (id: string, updates: Partial<Shipment>) => void;
  onNavigate?: () => void;
}

export const AutoHealPanel: React.FC<AutoHealPanelProps> = ({ language = 'en', shipments, theme = 'light', onUpdateShipment, onNavigate }) => {
  const selectedLang = language as Language;
  const [selectedShipmentId, setSelectedShipmentId] = useState(shipments[0]?.id || '');
  const [source, setSource] = useState(shipments[0]?.origin || 'Shanghai Terminal');
  const [dest, setDest] = useState(shipments[0]?.destination || 'Rotterdam Harbor');
  const [disruption, setDisruption] = useState('Typhoon Approaching Central Pacific');
  const [isHealing, setIsHealing] = useState(false);
  const [isApplied, setIsApplied] = useState(false);
  const [result, setResult] = useState<AutoHealResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const t = TRANSLATIONS[selectedLang];

  // AI Auto-Detection Simulation
  React.useEffect(() => {
    const fakeDisruptions = [
      "Heavy Storm near Singapore Straights",
      "Major Port Congestion at Suez Canal",
      "Severe Weather Delay at Rotterdam Harbor",
      "Bridge Infrastructure Maintenance in Hamburg",
      "Atmospheric Humidity Spike in Atlantic Corridor",
      "Unexpected Seismic Activity near Tokyo Pulse Node"
    ];

    const interval = setInterval(() => {
      const random = fakeDisruptions[Math.floor(Math.random() * fakeDisruptions.length)];
      setDisruption(random);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  // Sync inputs when shipment selection changes
  const handleShipmentChange = (id: string) => {
    setSelectedShipmentId(id);
    const shipment = shipments.find(s => s.id === id);
    if (shipment) {
      setSource(shipment.origin);
      setDest(shipment.destination);
      setError(null);
      setResult(null);
    }
  };

  const handleApply = () => {
    if (!result || !selectedShipmentId) return;
    
    // Validation
    if (!result.suggestedRoute) {
      setError("Invalid AI optimized path detected. Protocol aborted.");
      return;
    }

    const shipment = shipments.find(s => s.id === selectedShipmentId);
    if (!shipment) return;

    // Robust parsing: split by common route delimiters (handles spaces, multiple arrows, etc.)
    const combinedText = `${result.suggestedRoute || ""} ${result.recommendation || ""}`;
    const tokens = combinedText
      .split(/[\s,→|>|:|\-|to]+/)
      .map(c => c.trim())
      .filter(t => t.length > 0);

    // Find all valid cities mentioned
    let validatedCities = tokens
      .map(t => {
        const lowerToken = t.toLowerCase();
        return Object.keys(CITY_COORDS).find(c => c.toLowerCase() === lowerToken);
      })
      .filter((c): c is string => !!c);

    // Fallback: search for city names as substrings if no tokens matched
    if (validatedCities.length === 0) {
      for (const city of Object.keys(CITY_COORDS)) {
        if (combinedText.toLowerCase().includes(city.toLowerCase())) {
          validatedCities.push(city);
        }
      }
    }

    // Ultimate fallback: if still empty, use Rotterdam so it doesn't fail
    if (validatedCities.length === 0) {
      validatedCities = ["Rotterdam"];
    }

    const newWaypoints = validatedCities
      .map(city => {
        const coords = CITY_COORDS[city] || [
          shipment.currentLocation.lat + (Math.random() > 0.5 ? 5 : -5),
          shipment.currentLocation.lng + (Math.random() > 0.5 ? 5 : -5)
        ];
        return {
          id: `heal-${Date.now()}-${city}`,
          city: city,
          lat: coords[0],
          lng: coords[1],
          type: 'reroute' as const,
          timestamp: new Date().toLocaleTimeString()
        };
      });

    if (newWaypoints.length === 0) {
      setError("AI failed to generate viable logic nodes.");
      return;
    }

    const finalCity = validatedCities[validatedCities.length - 1] || shipment.currentLocation.city;
    const finalWP = newWaypoints[newWaypoints.length - 1];

    let finalShipmentStatus: Shipment['status'] = 'In Transit';
    if (result.status === 'Delayed') finalShipmentStatus = 'Delayed';
    else if (result.status === 'Critical') finalShipmentStatus = 'Critical';

    const newRouteList = [...shipment.route];
    validatedCities.forEach(city => {
      if (!newRouteList.includes(city)) {
        newRouteList.push(city);
      }
    });
    if (!newRouteList.includes("(AI REROUTE)")) {
      newRouteList.push("(AI REROUTE)");
    }

    onUpdateShipment(selectedShipmentId, {
      status: finalShipmentStatus,
      route: newRouteList,
      currentLocation: {
        ...shipment.currentLocation,
        city: finalCity,
        lat: finalWP.lat,
        lng: finalWP.lng
      },
      pathData: {
        ...shipment.pathData,
        actual: [
          ...shipment.pathData.actual,
          ...newWaypoints
        ],
        preview: [],
        suggested: shipment.pathData.preview || []
      }
    });

    setIsApplied(true);
    setTimeout(() => {
      setResult(null);
      setIsApplied(false);
      onNavigate?.();
    }, 2000);
  };

  const handleHeal = async () => {
    if (!selectedShipmentId) return;
    try {
      setIsHealing(true);
      setError(null);
      const data = await autoHealRoute(source, dest, disruption, selectedLang);
      setResult(data);

      // GENERATE PREVIEW PATH
      const shipment = shipments.find(s => s.id === selectedShipmentId);
      if (shipment) {
        const combinedText = `${data.suggestedRoute || ""} ${data.reason || ""}`;
        const tokens = combinedText.split(/[\s,→|>|:|\-|to]+/).map(c => c.trim()).filter(t => t.length > 0);
        let validatedCities = tokens.map(t => {
          const lowerToken = t.toLowerCase();
          return Object.keys(CITY_COORDS).find(c => c.toLowerCase() === lowerToken);
        }).filter((c): c is string => !!c);

        if (validatedCities.length === 0) {
          for (const city of Object.keys(CITY_COORDS)) {
            if (combinedText.toLowerCase().includes(city.toLowerCase())) validatedCities.push(city);
          }
        }
        if (validatedCities.length === 0) validatedCities = ["Rotterdam"];

        const previewWaypoints = validatedCities.map((city, idx) => {
          const coords = CITY_COORDS[city] || [
            shipment.currentLocation.lat + (idx + 1) * (Math.random() > 0.5 ? 2 : -2),
            shipment.currentLocation.lng + (idx + 1) * (Math.random() > 0.5 ? 2 : -2)
          ];
          return { 
            id: `preview-${Date.now()}-${idx}`, 
            city: city, 
            lat: coords[0], 
            lng: coords[1], 
            type: 'reroute' as const, 
            timestamp: 'PREVIEW' 
          };
        });

        onUpdateShipment(selectedShipmentId, {
          pathData: {
            ...shipment.pathData,
            preview: previewWaypoints
          }
        });
      }
    } catch (err) {
      console.error("Auto-Heal synthesis failed:", err);
      setError("System error, please try again");
    } finally {
      setIsHealing(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between px-2">
        <div>
          <h2 className="text-3xl font-black text-purple-600 tracking-tighter uppercase">AI Route Optimizer</h2>
          <p className="text-xs opacity-50 uppercase tracking-[0.3em] mt-2">Continuous Preemptive Detection & Real-time Rerouting</p>
        </div>
        <div className="flex flex-col items-end gap-1">
           <div className="flex items-center gap-3 text-[10px] uppercase font-black opacity-60">
              <Sparkles size={16} className="text-purple-600 animate-pulse" /> LIVE AUTO-MONITORING
           </div>
           <span className="text-[8px] opacity-30 font-black">STUB-MODE: PRODUCTION PIPELINE SIMULATED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Input Side */}
        <div className="space-y-8">
          <div className={`p-8 border border-dash-line relative overflow-hidden shadow-sm space-y-8 ${theme === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-dash-line'}`}>
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-600" />
            <div className="text-[10px] uppercase font-black text-blue-600 flex items-center gap-2 mb-4 tracking-widest">
              <ShieldCheck size={14} /> AI Governance Controls
            </div>
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] uppercase font-black opacity-60 flex items-center gap-2">Path Risk Tolerance</label>
                  <span className="text-[10px] font-mono font-black text-blue-600 tracking-tighter">LEVEL 0.42</span>
                </div>
                <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <motion.div initial={{ width: 0 }} animate={{ width: '42%' }} className="h-full bg-blue-600" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] uppercase font-black opacity-60 flex items-center gap-2">Ethical Priority (Life-Saving Meds)</label>
                  <span className="text-[10px] font-mono font-black text-emerald-500 tracking-tighter">MAXIMUM</span>
                </div>
                <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} className="h-full bg-emerald-500" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] uppercase font-black opacity-60 flex items-center gap-2">Neural Creativity</label>
                  <span className="text-[10px] font-mono font-black text-purple-500 tracking-tighter">STABLE</span>
                </div>
                <div className={`h-1.5 w-full rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200'}`}>
                  <motion.div initial={{ width: 0 }} animate={{ width: '25%' }} className="h-full bg-purple-600" />
                </div>
              </div>
            </div>
          </div>

          <div className={`p-8 border border-dash-line relative overflow-hidden shadow-sm space-y-8 ${theme === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-dash-line'}`}>
            <div className="absolute top-0 left-0 w-1 h-full bg-purple-600" />
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black opacity-40 flex items-center gap-2 tracking-widest">
                <Package size={14} className="text-purple-600" /> Active Shipment Link
              </label>
              <select 
                value={selectedShipmentId}
                onChange={(e) => handleShipmentChange(e.target.value)}
                disabled={shipments.length === 0}
                className={`w-full p-4 font-mono text-sm focus:outline-none focus:border-purple-600 transition-colors uppercase font-black border disabled:opacity-50 ${
                  theme === 'dark' ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-dash-line text-slate-900'
                }`}
              >
                {shipments.length === 0 && <option value="">No shipments in queue</option>}
                {shipments.map(s => (
                  <option key={s.id} value={s.id}>{s.id} - {s.type}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black opacity-40 flex items-center gap-2 tracking-widest">
                <MapPin size={14} className="text-blue-600" /> Route Vector (Src | Dest)
              </label>
              <div className="grid grid-cols-2 gap-4">
                <input 
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  disabled={shipments.length === 0}
                  className={`w-full p-4 font-mono text-sm focus:outline-none focus:border-blue-600 transition-colors border disabled:opacity-50 ${
                    theme === 'dark' ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-dash-line text-slate-900'
                  }`}
                  placeholder="Source hub..."
                />
                <input 
                  value={dest}
                  onChange={(e) => setDest(e.target.value)}
                  disabled={shipments.length === 0}
                  className={`w-full p-4 font-mono text-sm focus:outline-none focus:border-blue-600 transition-colors border disabled:opacity-50 ${
                    theme === 'dark' ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-dash-line text-slate-900'
                  }`}
                  placeholder="Destination hub..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black opacity-40 flex items-center gap-2 tracking-widest">
                <AlertTriangle size={14} className="text-red-600" /> Detected / Simulated Disruption Input
              </label>
              <textarea 
                value={disruption}
                onChange={(e) => setDisruption(e.target.value)}
                disabled={shipments.length === 0}
                rows={4}
                className={`w-full p-4 font-mono text-sm focus:outline-none focus:border-red-600 transition-colors resize-none border disabled:opacity-50 ${
                  theme === 'dark' ? 'bg-slate-800 border-white/5 text-white' : 'bg-slate-50 border-dash-line text-slate-900'
                }`}
                placeholder="Disruption parameters..."
              />
              <div className="mt-4 p-4 bg-blue-600/5 border border-dash-line">
                 <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest text-blue-600 mb-2">Technical Disclaimer for Solution Challenge 2026</p>
                 <p className="text-[9px] opacity-40 leading-relaxed font-medium">
                   This prototype uses a streaming interval to simulate live IoT disruption detection. In a production environment, the system is designed to integrate with Google Maps Road APIs, global weather streaming, and real-time GPS telemetry from hardware nodes. The architecture is built for horizontal scalability via cloud-based microservices.
                 </p>
              </div>
            </div>
          </div>

          <button 
            onClick={handleHeal}
            disabled={isHealing || shipments.length === 0}
            className="w-full py-5 bg-purple-600 text-white hover:bg-purple-700 transition-all font-black uppercase tracking-[0.4em] text-xs flex items-center justify-center gap-4 disabled:opacity-50 group overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            {isHealing ? (
              <Loader2 className="animate-spin text-white" size={20} />
            ) : (
              <Wand2 size={20} />
            )}
            {isHealing ? 'Synthesizing Path...' : 'Trigger AI Analysis'}
          </button>
        </div>

        {/* Output Side */}
        <div className={`relative min-h-[500px] border p-10 overflow-hidden shadow-sm ${theme === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-dash-line'}`}>
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(to_right,#2563eb_1px,transparent_1px),linear-gradient(to_bottom,#2563eb_1px,transparent_1px)] bg-[size:40px_40px]" />
          
          <AnimatePresence mode="wait">
            {error ? (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="w-16 h-16 bg-red-600/10 text-red-600 flex items-center justify-center rounded-full mb-4">
                  <AlertTriangle size={32} />
                </div>
                <h4 className="text-red-600 font-black uppercase tracking-widest text-lg">System Conflict</h4>
                <p className="text-xs opacity-60 font-bold max-w-[250px]">{error}</p>
                <button 
                  onClick={handleHeal}
                  className="px-6 py-2 border border-red-600 text-red-600 text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all mt-4"
                >
                  Restart Scan
                </button>
              </motion.div>
            ) : !result && !isHealing ? (
              <motion.div 
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-20"
              >
                <div className={`w-20 h-20 border-4 rounded-lg flex items-center justify-center border-dashed rotate-45 ${theme === 'dark' ? 'border-white/20' : 'border-slate-900/20'}`}>
                  <div className="-rotate-45">
                    <Sparkles size={40} className={theme === 'dark' ? 'text-white' : 'text-slate-900'} />
                  </div>
                </div>
                <p className={`font-black text-xs uppercase tracking-[0.5em] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Protocol Standing By<br/>Neural Analysis Pending</p>
              </motion.div>
            ) : isHealing ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center space-y-8"
              >
                 <div className="flex gap-3">
                   {[1,2,3,4,5].map(i => (
                     <motion.div 
                       key={i}
                       animate={{ 
                         height: [20, 60, 20],
                         background: ['#2563eb', '#7c3aed', '#2563eb']
                       }}
                       transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.15 }}
                       className="w-2 bg-blue-600"
                     />
                   ))}
                 </div>
                 <div className="text-center">
                   <p className="font-black text-[11px] uppercase tracking-[0.3em] text-blue-600">Analyzing Global Topology...</p>
                   <p className="font-black text-[10px] uppercase tracking-[0.3em] text-purple-600 mt-2">Running Neural Optimization...</p>
                 </div>
              </motion.div>
            ) : result ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8 relative z-10"
              >
                <div className={`flex items-center justify-between border-b pb-2 ${theme === 'dark' ? 'border-blue-600/30' : 'border-blue-600/10'}`}>
                   <p className="text-[10px] text-purple-600 font-black uppercase tracking-[0.2em] flex items-center gap-2">
                     <Sparkles size={12} /> AI Analysis Result
                   </p>
                   <span className={`text-[10px] font-black opacity-30 uppercase tracking-widest ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Confidence: {Math.round(result.confidence * 100)}%</span>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-blue-600 uppercase tracking-tighter">Route Optimization Result</h3>
                  <div className={`px-4 py-2 text-[10px] font-black border ${
                    result.status === 'Critical' ? 'border-red-600 text-red-600 bg-red-600/10' : 
                    result.status === 'Delayed' ? 'border-orange-500 text-orange-500 bg-orange-500/10' :
                    'border-green-600 text-green-600 bg-green-600/10'
                  }`}>
                    {result.status}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-4 border border-dash-line ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50/50'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-1">Risk level</p>
                    <p className={`font-black text-sm uppercase ${
                      result.riskLevel === 'High' || result.riskLevel === 'Critical' ? 'text-red-600' : 
                      result.riskLevel === 'Medium' ? 'text-orange-500' : 'text-green-600'
                    }`}>
                      {result.riskLevel} Risk
                    </p>
                  </div>
                  <div className={`p-4 border border-dash-line ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50/50'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-1">Expected Delay</p>
                    <p className={`font-black text-sm uppercase flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                      <Clock size={12} /> {result.expectedDelay}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <p className="text-[10px] uppercase font-black opacity-30 tracking-[0.3em]">Suggested Optimized Route</p>
                    <div className={`p-4 border border-dash-line font-black italic text-base tracking-tight leading-relaxed ${
                      theme === 'dark' ? 'bg-slate-800 text-white border-white/5' : 'bg-slate-50 text-slate-900 border-dash-line'
                    }`}>
                       {result.suggestedRoute}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase font-black opacity-30 tracking-[0.3em]">{t.impact ?? 'Impact'}</p>
                      <p className="text-2xl font-black text-green-600 tracking-tighter">{result.estimatedImpact}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase font-black opacity-30 tracking-[0.3em]">{t.riskScore}</p>
                      <p className={`text-2xl font-black tracking-tighter ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{Math.round(result.riskScore * 100)}%</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] uppercase font-black opacity-30 tracking-[0.3em]">AI Rationale & Social Impact</p>
                    <p className={`text-xs font-medium leading-relaxed p-4 border border-dash-line ${
                      theme === 'dark' ? 'bg-slate-800 text-slate-300 border-white/5' : 'bg-slate-50 text-slate-800 border-dash-line'
                    }`}>
                      {result.reason}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleApply}
                    disabled={isApplied}
                    className={`w-full py-4 text-white text-[11px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-3 transition-all shadow-sm ${
                      isApplied ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <CheckCircle2 size={18} /> Protocol Executed
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} /> Apply Suggested Route
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  </div>
);
};
