import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { Shipment, Waypoint } from '../types';
import { MOCK_SHIPMENTS } from '../constants';

// Fixed marker icon issue in Leaflet with React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapViewProps {
  onShipmentSelect: (shipment: Shipment) => void;
  theme?: 'dark' | 'light';
  shipments: Shipment[];
}

const createCustomIcon = (shipment: Shipment, theme: 'dark' | 'light' = 'dark') => {
  const statusColor = shipment.status === 'Critical' ? '#dc2626' : 
                     shipment.status === 'Delayed' ? '#f59e0b' : 
                     shipment.status === 'Hub Stagnation' ? '#f59e0b' : '#16a34a';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
        <div style="background: ${statusColor}; color: white; font-family: 'Inter', sans-serif; font-weight: 800; font-size: 11px; padding: 3px 6px; border: 2px solid ${theme === 'dark' ? '#0f172a' : '#fff'}; white-space: nowrap; border-radius: 4px;">
          ${shipment.id}
        </div>
        <div style="width: 8px; height: 8px; background: #2563eb; border-radius: 50%; border: 2px solid ${theme === 'dark' ? '#0f172a' : '#fff'}; margin-top: 4px;"></div>
      </div>
    `,
    iconSize: [70, 40],
    iconAnchor: [35, 35]
  });
};

export const MapView: React.FC<MapViewProps> = ({ onShipmentSelect, theme = 'dark', shipments }) => {
  const tileLayerUrl = theme === 'dark' 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  return (
    <div className={`h-[650px] border border-dash-line relative overflow-hidden group ${theme === 'dark' ? 'bg-dash-bg' : 'bg-white'}`}>
      <div className="absolute top-4 left-4 z-[1000] space-y-3">
        <div className={`${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'} p-4 border border-dash-line shadow-sm`}>
          <div className="text-[11px] uppercase font-black tracking-[0.2em] flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-600 rounded-full" /> 
            GLOBAL LOGISTICS MESH
          </div>
        </div>
        <div className={`${theme === 'dark' ? 'bg-slate-900/90' : 'bg-white/90'} backdrop-blur-xl p-4 border border-dash-line text-[10px] uppercase font-black space-y-3 shadow-md`}>
           <div className="flex items-center gap-3">
             <div className="w-6 h-1 bg-slate-400 border-t border-dashed opacity-40" /> <span className="opacity-60">Baseline Vector</span>
           </div>
           <div className="flex items-center gap-3">
             <div className="w-6 h-1 bg-blue-600" /> <span className="text-blue-600">Active Pulse</span>
           </div>
           <div className="flex items-center gap-3">
             <div className="w-6 h-1 bg-purple-600" /> <span className="text-purple-600">Neuro-Reroute</span>
           </div>
        </div>
      </div>
      
      <MapContainer 
        key={theme}
        center={[20, 10]} 
        zoom={3} 
        style={{ height: '100%', width: '100%', background: theme === 'dark' ? '#0f172a' : '#f8fafc' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; THE PERISHABLE PULSE'
          url={tileLayerUrl}
        />

        {shipments.map((shipment) => {
          const plannedCoords = shipment.pathData.planned.map(w => [w.lat, w.lng] as [number, number]);
          const actualCoords = shipment.pathData.actual.map(w => [w.lat, w.lng] as [number, number]);
          
          return (
            <React.Fragment key={shipment.id}>
              {/* Planned Route */}
              <Polyline 
                positions={plannedCoords} 
                pathOptions={{ 
                  color: '#94a3b8', 
                  weight: 1.5, 
                  dashArray: '8, 12', 
                  opacity: 0.3 
                }} 
              />

              {/* Actual Route */}
              {shipment.pathData.actual.length > 1 && (
                <Polyline 
                  positions={actualCoords} 
                  pathOptions={{ 
                    color: shipment.pathData.actual.some(w => w.type === 'reroute') ? '#7c3aed' : '#2563eb', 
                    weight: 3,
                    opacity: 0.8,
                    lineJoin: 'round'
                  }} 
                />
              )}

              {/* Waypoints */}
              {[...shipment.pathData.planned, ...shipment.pathData.actual].map((wp, i) => (
                <CircleMarker
                  key={`${shipment.id}-wp-${i}-${wp.lat}`}
                  center={[wp.lat, wp.lng]}
                  radius={wp.type === 'planned' ? 1.5 : 4}
                  pathOptions={{
                    fillColor: wp.type === 'planned' ? '#94a3b8' : wp.type === 'reroute' ? '#7c3aed' : '#2563eb',
                    fillOpacity: 1,
                    color: '#fff',
                    weight: 1.5
                  }}
                >
                  <Popup>
                    <div className={`p-2 font-mono text-[11px] border border-blue-600 ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}`}>
                      <p className="font-black border-b border-black/10 mb-2 uppercase text-blue-600 tracking-widest">{wp.type} Node</p>
                      <p className="flex justify-between gap-4"><span className="opacity-50">LOCATION:</span> <span className="font-bold">{wp.city}</span></p>
                      {wp.timestamp && <p className="flex justify-between gap-4"><span className="opacity-50">LOG-TIME:</span> <span className="font-bold">{wp.timestamp}</span></p>}
                      <div className="mt-2 text-[9px] opacity-30 text-center font-bold">NODE-ID: {wp.id}</div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}

              {/* Final Marker */}
              <Marker 
                position={[shipment.currentLocation.lat, shipment.currentLocation.lng]}
                icon={createCustomIcon(shipment, theme as 'dark' | 'light')}
                eventHandlers={{
                  click: () => {
                    onShipmentSelect(shipment);
                  }
                }}
              >
                <Popup className="technical-popup">
                  <div className="p-3 min-w-[220px] space-y-3">
                    <div className="border-b border-blue-600/30 pb-2">
                       <p className="text-sm font-black text-blue-600 tracking-tighter">{shipment.id}</p>
                       <p className={`text-[10px] opacity-60 uppercase font-black tracking-widest ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{shipment.type}</p>
                    </div>
                    <div className={`text-[10px] space-y-2 p-3 border border-dash-line ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-900/5'}`}>
                      <p className="flex justify-between"><span className="opacity-60">GEO-STATION:</span> <span className="font-bold underline">{shipment.currentLocation.city}</span></p>
                      <p className="flex justify-between"><span className="opacity-60">PULSE:</span> <span className="font-bold text-green-600">NOMINAL</span></p>
                      <p className="flex justify-between"><span className="opacity-60">RISK INDEX:</span> <span className="font-bold text-red-600">0.024</span></p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onShipmentSelect(shipment);
                      }}
                      className="w-full bg-blue-600 text-white text-[11px] py-2 mt-2 uppercase font-black tracking-[0.2em] hover:bg-blue-700 transition-all font-sans"
                    >
                      ENGAGE NODE
                    </button>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
