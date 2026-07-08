import React, { useEffect } from 'react';
import { MapContainer as LeafletMap, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Vite dynamic import issues for Leaflet markers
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

// Custom marker colors for different days/types (optional, but let's make it look premium)
const createNumberIcon = (number, isBreak = false) => {
  return L.divIcon({
    html: `<div class="flex items-center justify-center w-7 h-7 rounded-full border-2 border-white text-xs font-bold text-white shadow-md ${
      isBreak ? 'bg-orange-500' : 'bg-indigo-600 dark:bg-violet-600'
    }">${number}</div>`,
    className: 'custom-number-icon',
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

// Component to dynamically update map center and zoom when target destination changes
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function MapContainer({ center = [48.8566, 2.3522], attractions = [] }) {
  // Filter out any break points (like lunch) that don't have lat/lon coordinates
  const markers = attractions
    .filter(attr => attr.latitude && attr.longitude)
    .map((attr, index) => ({
      ...attr,
      index: index + 1,
      position: [parseFloat(attr.latitude), parseFloat(attr.longitude)]
    }));

  const polylinePositions = markers.map(m => m.position);
  
  // Calculate map center bounds
  const mapCenter = center && center[0] ? center : [48.8566, 2.3522];

  return (
    <div className="w-full h-full relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-950">
      <LeafletMap center={mapCenter} zoom={13} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Render Markers */}
        {markers.map((marker) => (
          <Marker 
            key={marker.id} 
            position={marker.position} 
            icon={createNumberIcon(marker.index)}
          >
            <Popup>
              <div className="p-1 dark:text-slate-900">
                <div className="font-bold text-sm text-indigo-900">{marker.name}</div>
                <div className="text-xs font-semibold text-slate-500 mb-1">{marker.category}</div>
                <p className="text-xs text-slate-600 mb-2 leading-tight">{marker.description}</p>
                <div className="flex items-center justify-between text-xs font-medium border-t pt-1.5 mt-1 border-slate-100">
                  <span className="text-amber-600 font-bold">★ {marker.rating}</span>
                  <span className="text-slate-700">{marker.time_slot}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Render Route Polyline */}
        {polylinePositions.length > 1 && (
          <Polyline 
            positions={polylinePositions} 
            color="#6366f1" 
            weight={3.5} 
            dashArray="8, 6" 
            opacity={0.85} 
          />
        )}
        
        <MapRecenter center={mapCenter} />
      </LeafletMap>
      
      {/* Floating map legend */}
      <div className="absolute bottom-4 left-4 z-50 bg-white/95 dark:bg-slate-900/95 p-3 rounded-lg shadow-md border border-slate-200 dark:border-slate-800 max-w-xs text-xs">
        <h4 className="font-bold mb-1.5 text-slate-800 dark:text-slate-200">Trip Route Markers</h4>
        <div className="space-y-1.5 text-slate-600 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] text-white font-bold">1</span>
            <span>Attraction sequence</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 border-t-2 border-dashed border-indigo-500 inline-block"></span>
            <span>Optimized driving/walking order</span>
          </div>
        </div>
      </div>
    </div>
  );
}
