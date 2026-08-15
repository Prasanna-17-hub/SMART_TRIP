import React, { useEffect } from 'react';
import { MapContainer as LeafletMap, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: iconRetina,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const createNumberIcon = (number, isBreak = false) => {
  return L.divIcon({
    html: `<div class="flex items-center justify-center w-7 h-7 rounded-full border-2 border-white text-xs font-black text-white shadow-lg ${
      isBreak ? 'bg-amber-500' : 'bg-indigo-600'
    }">${number}</div>`,
    className: 'custom-number-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function MapContainer({ center = [35.0116, 135.7681], attractions = [] }) {
  const markers = attractions
    .filter(attr => attr.latitude && attr.longitude)
    .map((attr, index) => ({
      ...attr,
      index: index + 1,
      position: [parseFloat(attr.latitude), parseFloat(attr.longitude)]
    }));

  const polylinePositions = markers.map(m => m.position);
  const mapCenter = center && center[0] ? center : [35.0116, 135.7681];

  return (
    <div className="w-full h-full relative overflow-hidden rounded-2xl border border-slate-800 shadow-xl bg-slate-950">
      <LeafletMap center={mapCenter} zoom={13} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {markers.map((marker) => (
          <Marker 
            key={marker.id || marker.index} 
            position={marker.position} 
            icon={createNumberIcon(marker.index, marker.is_break)}
          >
            <Popup>
              <div className="p-1">
                <div className="font-extrabold text-sm text-indigo-400">{marker.name}</div>
                <div className="text-[10px] font-bold text-slate-400 mb-1">{marker.category}</div>
                <p className="text-xs text-slate-300 mb-2 leading-tight">{marker.description}</p>
                <div className="flex items-center justify-between text-xs font-bold border-t pt-1.5 border-slate-800">
                  <span className="text-amber-400">★ {marker.rating}</span>
                  <span className="text-slate-400">{marker.time_slot}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {polylinePositions.length > 1 && (
          <Polyline 
            positions={polylinePositions} 
            color="#818cf8" 
            weight={3.5} 
            dashArray="8, 6" 
            opacity={0.9} 
          />
        )}
        
        <MapRecenter center={mapCenter} />
      </LeafletMap>
      
      {/* Floating map legend */}
      <div className="absolute bottom-4 left-4 z-50 bg-slate-900/95 p-3 rounded-xl shadow-xl border border-slate-800 max-w-xs text-xs text-left">
        <h4 className="font-extrabold mb-1.5 text-white">Trip Route Markers</h4>
        <div className="space-y-1.5 text-slate-400 font-semibold text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] text-white font-bold">1</span>
            <span>Attraction Visit Pins</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 border-t-2 border-dashed border-indigo-400 inline-block"></span>
            <span>Driving / Walking Route</span>
          </div>
        </div>
      </div>
    </div>
  );
}
