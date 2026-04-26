import React, { useState } from 'react';
import { ShieldAlert, Thermometer, Clock, Activity, MapPin, ChevronRight, AlertTriangle, Wand2, Sparkles, CheckCircle2, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Shipment, RiskAnalysis } from '../types';
import { analyzeShipmentRisk } from '../services/gemini';
import { Language, TRANSLATIONS } from '../translations';
import { CITY_COORDS } from '../constants';

interface ShipmentListItemProps {
  shipment: Shipment;
  language?: Language;
  theme?: 'dark' | 'light';
  onUpdate?: (updates: Partial<Shipment>) => void;
}

export const ShipmentListItem: React.FC<ShipmentListItemProps> = ({ shipment, language = 'en', theme = 'light', onUpdate }) => {
  const selectedLang = language as Language;
  const [isExpanded, setIsExpanded] = useState(false);
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  const t = TRANSLATIONS[selectedLang];

  const handleApplyRoute = () => {
    if (!analysis) return;
    

    // Extract potential city names from recommendation or suggested route
    const combinedText = `${analysis.suggestedRoute || ""} ${analysis.recommendation || ""}`;
    const tokens = combinedText
      .split(/[\s,→|>|:|\-|to]+/)
      .map(c => c.trim())
      .filter(t => t.length > 0);

    // Find all cities mentioned that we have coordinates for
    let validatedCities = tokens
      .map(t => {
        const lowerToken = t.toLowerCase();
        return Object.keys(CITY_COORDS).find(c => c.toLowerCase() === lowerToken);
      })
      .filter((c): c is string => !!c);

    // Substring fallback for coordinates
    if (validatedCities.length === 0) {
      for (const city of Object.keys(CITY_COORDS)) {
        if (combinedText.toLowerCase().includes(city.toLowerCase())) {
          validatedCities.push(city);
        }
      }
    }

    // Default to last mentioned word if it "looks like" a city or just fallback to Rotterdam
    if (validatedCities.length === 0) {
      const lastToken = tokens[tokens.length - 1];
      if (lastToken && /^[A-Z]/.test(lastToken)) {
        validatedCities = [lastToken];
      } else {
        validatedCities = ["Rotterdam"];
      }
    }

    const newRoute = [...shipment.route];
    const newWaypoints = validatedCities.map((city, idx) => {
      if (!newRoute.includes(city)) {
        newRoute.push(city);
      }
      
      const coords = CITY_COORDS[city] || [
        shipment.currentLocation.lat + (idx + 1) * (Math.random() > 0.5 ? 2 : -2),
        shipment.currentLocation.lng + (idx + 1) * (Math.random() > 0.5 ? 2 : -2)
      ];

      return { 
        id: `ai-${Date.now()}-${idx}`, 
        city: city, 
        lat: coords[0], 
        lng: coords[1], 
        type: 'reroute' as const, 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      };
    });
    
    if (!newRoute.includes("(AI REROUTE)")) {
      newRoute.push("(AI REROUTE)");
    }

    const lastWP = newWaypoints[newWaypoints.length - 1];
    let finalStatus: Shipment['status'] = 'In Transit';
    if (analysis.status === 'Delayed') finalStatus = 'Delayed';
    else if (analysis.status === 'Critical') finalStatus = 'Critical';

    onUpdate?.({
      status: finalStatus,
      route: newRoute,
      currentLocation: {
        ...shipment.currentLocation,
        city: lastWP.city,
        lat: lastWP.lat,
        lng: lastWP.lng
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
      setAnalysis(null);
      setIsExpanded(false);
      setIsApplied(false);
    }, 2000);
  };

  const handleAnalyze = async () => {
    if (isAnalyzing) return;
    try {
      setIsAnalyzing(true);
      const result = await analyzeShipmentRisk(shipment, selectedLang);
      setAnalysis(result);
      
      // GENERATE PREVIEW PATH
      const combinedText = `${result.suggestedRoute || ""} ${result.recommendation || ""}`;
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

      onUpdate?.({
        pathData: {
          ...shipment.pathData,
          preview: previewWaypoints
        }
      });

      setIsExpanded(true);
    } catch (err) {
      console.error("AI Analysis Error:", err);
      alert("System error, please try again");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Critical': return 'border-red-600 text-red-600 bg-red-600/10 font-black uppercase';
      case 'Delayed': return 'border-orange-500 text-orange-500 bg-orange-500/10 font-black uppercase';
      case 'Hub Stagnation': return 'border-yellow-600 text-yellow-600 bg-yellow-600/10 font-black uppercase';
      default: return 'border-green-600 text-green-600 bg-green-600/10 font-black uppercase';
    }
  };

  return (
    <div className="border-b border-dash-line last:border-b-0">
      <div 
        id={`shipment-${shipment.id}`}
        className={`data-row cursor-pointer group transition-colors ${
          theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-blue-600/5'
        }`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="data-value font-black text-blue-600 text-lg select-all">{shipment.id}</span>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-black uppercase tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{shipment.type}</span>
            {shipment.type.toLowerCase().includes('med') || shipment.type.toLowerCase().includes('vaccine') ? (
              <span className="text-[8px] bg-emerald-500/20 text-emerald-500 px-2 py-0.5 font-black uppercase rounded-sm border border-emerald-500/30">
                {t.socialPriority}
              </span>
            ) : null}
          </div>
          <span className="text-[10px] opacity-40 font-bold uppercase tracking-widest">{shipment.origin} <span className="text-blue-600">{" >> "}</span> {shipment.destination}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-600" />
          <span className={`text-xs font-bold truncate uppercase ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{shipment.currentLocation.city}</span>
        </div>
        <div className="flex flex-col justify-center">
           <div className="flex items-center gap-2">
              <Thermometer size={14} className={shipment.telemetry.temp > shipment.limits.maxTemp ? 'text-red-600' : 'text-blue-600'} />
              <span className={`data-value text-xs font-black ${theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}`}>{shipment.telemetry.temp}°C</span>
           </div>
           <div className="flex items-center gap-2 opacity-30">
              <Activity size={12} className={theme === 'dark' ? 'text-white' : 'text-slate-900'} />
              <span className={`data-value text-[10px] ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.shock}G</span>
           </div>
        </div>
        <div className="flex items-center justify-end gap-4">
          <span className={`px-3 py-1 text-[10px] border whitespace-nowrap ${getStatusStyle(shipment.status)}`}>
            {shipment.status}
          </span>
          <ChevronRight size={18} className={`transition-transform text-blue-600 ${isExpanded ? 'rotate-90' : ''}`} />
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`overflow-hidden backdrop-blur-md ${theme === 'dark' ? 'bg-white/5' : 'bg-white/40'}`}
          >
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className={`flex items-center gap-3 border-b pb-3 ${theme === 'dark' ? 'border-white/10' : 'border-black/5'}`}>
                  <Activity size={16} className="text-blue-600" />
                  <h3 className="font-black text-[11px] opacity-40 uppercase tracking-[0.3em]">{t.neuralTelemetry}</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-4 border group hover:border-blue-600 transition-colors ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-2">{t.thermalState}</p>
                    <p className={`data-value text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.temp}°C</p>
                    <p className="text-[9px] font-bold opacity-30 mt-1 uppercase">Safe Delta: {shipment.limits.minTemp}-{shipment.limits.maxTemp}°C</p>
                  </div>
                  <div className={`p-4 border group hover:border-blue-600 transition-colors ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-2">{t.molecularSaturation}</p>
                    <p className={`data-value text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.humidity}%</p>
                  </div>
                  <div className={`p-4 border group hover:border-blue-600 transition-colors ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-2">{t.inertiaVector}</p>
                    <p className={`data-value text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.telemetry.shock}G</p>
                    <p className="text-[9px] font-bold opacity-30 mt-1 uppercase">Max G: {shipment.limits.maxShock}G</p>
                  </div>
                  <div className={`p-4 border group hover:border-blue-600 transition-colors ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                    <p className="text-[10px] uppercase font-black opacity-30 mb-2">{t.syncFrequency}</p>
                    <p className="data-value text-xl font-black text-green-600">OPTIMAL</p>
                  </div>
                </div>
                
                <div className={`p-5 border relative overflow-hidden group ${theme === 'dark' ? 'border-blue-600/40 bg-blue-600/10' : 'border-blue-600/20 bg-blue-600/5'}`}>
                  <p className="text-[10px] uppercase font-black mb-4 flex items-center gap-2 text-blue-600">
                    <History size={14} /> LOGISTICS EVENT TIMELINE
                  </p>
                  <div className="space-y-4 relative before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1px] before:bg-blue-600/20">
                    {shipment.pathData.actual.slice(-4).reverse().map((wp, idx) => (
                      <div key={wp.id} className="relative pl-6 flex flex-col gap-1">
                        <div className={`absolute left-0 top-1 w-[14px] h-[14px] rounded-full border-2 border-dash-bg ${wp.type === 'reroute' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-blue-600'}`} />
                        <div className="flex justify-between items-center">
                          <span className={`text-[11px] font-black uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{wp.city}</span>
                          <span className="text-[9px] font-bold opacity-30 tracking-tighter">{wp.timestamp}</span>
                        </div>
                        <div className="text-[9px] opacity-40 uppercase font-black tracking-widest flex items-center gap-2">
                           {wp.type === 'reroute' ? (
                             <span className="text-emerald-500">Auto-Heal: Route Optimized</span>
                           ) : (
                             <span>Station Arrival Logged</span>
                           )}
                           <span className="text-[7px]">/ {idx === 0 ? 'LATEST' : 'SEQUENCE'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className={`p-5 border relative overflow-hidden group ${theme === 'dark' ? 'border-blue-600/40 bg-blue-600/10' : 'border-blue-600/20 bg-blue-600/5'}`}>
                  <p className="text-[10px] uppercase font-black mb-4 flex items-center gap-2 text-blue-600">
                    <Clock size={14} /> {t.pathOscillation}
                  </p>
                  <div className={`flex flex-wrap items-center gap-4 text-[11px] font-black uppercase mb-4 ${theme === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>
                    {shipment.route.map((stop, idx) => (
                      <React.Fragment key={`${stop}-${idx}`}>
                        <span className={stop === shipment.currentLocation.city ? 'text-blue-600 underline decoration-2 underline-offset-4' : 'opacity-30'}>{stop}</span>
                        {idx < shipment.route.length - 1 && <span className="opacity-10">/</span>}
                      </React.Fragment>
                    ))}
                  </div>
                  {shipment.pathData.actual.some(w => w.type === 'reroute') && (
                    <div className="flex items-center gap-3 p-3 bg-purple-600/10 border border-purple-600/20 text-[10px] uppercase font-black text-purple-600">
                      <AlertTriangle size={14} /> HEURISTIC SHIFT: NEURO-OPTIMIZATION RE-PATHING ACTIVE
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className={`flex justify-between items-center border-b pb-3 ${theme === 'dark' ? 'border-white/10' : 'border-black/5'}`}>
                  <div className="flex items-center gap-3">
                    <Wand2 size={16} className="text-purple-600" />
                    <h3 className="font-black text-[11px] opacity-40 uppercase tracking-[0.3em]">{t.aiCore}</h3>
                  </div>
                  {!analysis && !isAnalyzing && (
                    <button 
                      onClick={handleAnalyze}
                      className="text-[10px] font-black bg-purple-600 text-white px-6 py-2 uppercase hover:bg-purple-700 transition-all border border-purple-600/20 shadow-sm"
                    >
                      {t.initNeuroSync}
                    </button>
                  )}
                </div>

                {isAnalyzing && (
                  <div className="flex flex-col items-center py-16 space-y-6">
                    <div className="relative">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full"
                      />
                      <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-600" size={20} />
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-widest font-black text-purple-600 animate-pulse">AI Predictive Analysis Running...</p>
                    <p className="text-[8px] opacity-40 uppercase font-bold text-center mt-2 max-w-[200px]">Production: Continuous monitoring via streaming IoT telemetry (Kafka pipeline)</p>
                </div>
                )}

                {analysis && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6"
                  >
                    <div className={`flex items-center justify-between border-b pb-2 ${theme === 'dark' ? 'border-purple-600/30' : 'border-purple-600/10'}`}>
                       <p className="text-[10px] text-purple-600 font-black uppercase tracking-[0.2em] flex items-center gap-2">
                         <Sparkles size={12} /> AI Analysis Result
                       </p>
                       <span className="text-[10px] font-black opacity-30 uppercase tracking-widest">Confidence: {Math.round(analysis.confidence * 100)}%</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] uppercase font-black opacity-40">{t.riskScore}</span>
                        <div className={`h-3 w-40 border rounded-full overflow-hidden shadow-inner ${theme === 'dark' ? 'bg-slate-800 border-white/5' : 'bg-slate-200 border-black/5'}`}>
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${analysis.riskScore * 100}%` }}
                            className={`h-full transition-colors duration-500 ${
                              analysis.riskScore > 0.7 ? 'bg-red-600' : 
                              analysis.riskScore > 0.4 ? 'bg-orange-500' : 'bg-blue-600'
                            }`}
                          />
                        </div>
                      </div>
                      <span className={`font-black text-2xl tracking-tighter ${
                         analysis.riskScore > 0.7 ? 'text-red-600' : 
                         analysis.riskScore > 0.4 ? 'text-orange-500' : 'text-blue-600'
                      }`}>{Math.round(analysis.riskScore * 100)}%</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 border ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                        <p className="text-[10px] uppercase font-black opacity-30 mb-1">Status</p>
                        <p className={`font-black text-xs uppercase ${analysis.status === 'Critical' ? 'text-red-600' : analysis.status === 'Delayed' ? 'text-orange-500' : 'text-green-600'}`}>
                          {analysis.status} / {analysis.riskLevel} Risk
                        </p>
                      </div>
                      <div className={`p-4 border ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                        <p className="text-[10px] uppercase font-black opacity-30 mb-1">Impact Type</p>
                        <p className={`font-black text-xs uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{analysis.issue}</p>
                      </div>
                      <div className={`p-4 border ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                        <p className="text-[10px] uppercase font-black opacity-30 mb-1">Expected Delay</p>
                        <p className={`font-black text-xs uppercase tracking-widest ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{analysis.expectedDelay}</p>
                      </div>
                      <div className={`p-4 border ${theme === 'dark' ? 'border-white/10 bg-white/5' : 'border-black/5 bg-white/5'}`}>
                        <p className="text-[10px] uppercase font-black opacity-30 mb-1">Risk Logic</p>
                        <p className={`text-[11px] font-medium line-clamp-3 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{analysis.reason}</p>
                      </div>
                      {analysis.socialImpact && (
                        <div className={`p-4 border col-span-2 ${theme === 'dark' ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-emerald-500/10 bg-emerald-500/5'}`}>
                          <p className="text-[10px] uppercase font-black text-emerald-600 mb-1 flex items-center gap-2">
                             <CheckCircle2 size={12} /> Social Good Impact
                          </p>
                          <p className={`text-[11px] font-bold ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>{analysis.socialImpact}</p>
                        </div>
                      )}
                    </div>

                    {analysis.suggestedRoute && (
                      <div className={`p-4 border ${theme === 'dark' ? 'border-blue-600/30 bg-blue-600/10' : 'border-blue-600/10 bg-blue-600/5'}`}>
                        <p className="text-[10px] uppercase font-black text-blue-600 mb-2">{t.suggestedOptimizedRoute}</p>
                        <p className={`text-xs font-black tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{analysis.suggestedRoute}</p>
                      </div>
                    )}

                    <div className={`p-5 border shadow-sm relative group overflow-hidden ${theme === 'dark' ? 'bg-slate-800 border-red-600/50' : 'bg-white border-red-600'}`}>
                      <div className="absolute top-0 right-0 p-2 opacity-5">
                         <ShieldAlert size={48} className={theme === 'dark' ? 'text-white' : 'text-slate-900'} />
                      </div>
                      <p className="text-[10px] uppercase font-black mb-3 flex items-center gap-2 text-red-600 tracking-[0.2em]">
                        <ShieldAlert size={16} /> {t.recommendationLabel}
                      </p>
                      <p className={`text-sm font-black leading-relaxed tracking-tight uppercase ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>"{analysis.recommendation}"</p>
                      <div className="flex justify-end mt-4">
                        <button 
                          onClick={handleApplyRoute}
                          disabled={isApplied}
                          className={`px-4 py-2 text-white text-[9px] font-black uppercase tracking-[0.2em] transition-colors shadow-sm ${
                            isApplied ? 'bg-emerald-600' : 'bg-blue-600 hover:bg-blue-700'
                          }`}
                        >
                          {isApplied ? 'Success' : t.applyRoute}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
