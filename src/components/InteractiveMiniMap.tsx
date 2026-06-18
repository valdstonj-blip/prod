import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Loader2, HelpCircle, Navigation } from 'lucide-react';

// Fix leaflet default marker icons in React/Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Standard defaults (Fortaleza/Ceará context)
const DEFAULT_CENTER: [number, number] = [-3.71722, -38.54306];

const geocodeCache: Record<string, [number, number]> = {};

function parseCoordinates(str: string): [number, number] | null {
  if (!str) return null;
  // Match standard decimal coordinates like "-3.1234, -38.1234"
  const match = str.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (!isNaN(lat) && !isNaN(lng)) {
      return [lat, lng];
    }
  }
  return null;
}

// Sub-component to invalidate size on dynamic mount/resize to prevent grey tiles
function MapAutoInvalidate() {
  const map = useMap();
  useEffect(() => {
    const timeouts = [50, 150, 300, 600, 1000];
    const handles = timeouts.map(ms => 
      setTimeout(() => {
        map.invalidateSize();
      }, ms)
    );
    return () => {
      handles.forEach(clearTimeout);
    };
  }, [map]);
  return null;
}

// Sub-component to smoothly change view without re-mounting
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.panTo(center, { animate: true, duration: 1.2 });
  }, [center, map]);
  return null;
}

interface InteractiveMiniMapProps {
  location: string;
}

export default function InteractiveMiniMap({ location }: InteractiveMiniMapProps) {
  const [coords, setCoords] = useState<[number, number]>(DEFAULT_CENTER);
  const [isLoading, setIsLoading] = useState(false);
  const [zoom, setZoom] = useState(15);

  useEffect(() => {
    if (!location) return;

    const cleanLocation = location.trim();
    const parsed = parseCoordinates(cleanLocation);
    if (parsed) {
      setCoords(parsed);
      setIsLoading(false);
      return;
    }

    if (geocodeCache[cleanLocation]) {
      setCoords(geocodeCache[cleanLocation]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();

    // Try a refined query preferring Ceará region
    const suffix = (cleanLocation.toLowerCase().includes('ceará') || cleanLocation.toLowerCase().includes('ce'))
      ? ''
      : ', Ceará, Brasil';
    const query = `${cleanLocation}${suffix}`;

    fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`, {
      signal: controller.signal
    })
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          const result: [number, number] = [lat, lon];
          geocodeCache[cleanLocation] = result;
          setCoords(result);
        } else {
          // Retry without suffix just in case
          return fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(cleanLocation)}`, {
            signal: controller.signal
          })
            .then(res => res.json())
            .then(data2 => {
              if (data2 && data2.length > 0) {
                const lat = parseFloat(data2[0].lat);
                const lon = parseFloat(data2[0].lon);
                const result: [number, number] = [lat, lon];
                geocodeCache[cleanLocation] = result;
                setCoords(result);
              }
            });
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          console.warn("Erro ao buscar coordenadas para o mapa:", err);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [location]);

  return (
    <div className="space-y-1.5 font-sans relative">
      <div className="w-full h-48 rounded-xl border border-slate-200 overflow-hidden relative shadow-sm bg-slate-100 z-10 transition-all duration-300">
        
        {/* Loading overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs z-[400] flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
            <span className="text-[10px] font-bold text-white uppercase tracking-wider font-mono">Buscando coordenadas...</span>
          </div>
        )}

        <MapContainer 
          center={coords} 
          zoom={zoom} 
          scrollWheelZoom={true} 
          style={{ width: '100%', height: '100%' }}
          zoomControl={false}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={coords}>
            <Popup>
              <div className="text-[11px] font-sans p-1 max-w-[200px]">
                <div className="font-bold text-brand-navy border-b border-slate-100 pb-1 mb-1 flex items-center gap-1.5 uppercase">
                  <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  Área do Apoio
                </div>
                <div className="text-slate-600 font-semibold text-[10px] leading-tight">
                  {location}
                </div>
                <div className="text-[9px] text-slate-400 mt-1 font-mono italic">
                  Lat: {coords[0].toFixed(5)} | Lng: {coords[1].toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>

          <MapAutoInvalidate />
          <ChangeView center={coords} />
        </MapContainer>

        {/* Legend overlays */}
        <div className="absolute bottom-2 right-2 z-[400] bg-white/95 backdrop-blur-xs shadow-md border border-slate-200 rounded-lg px-2 py-1 flex items-center gap-1.5 text-[8px] font-black text-slate-700 uppercase tracking-widest font-mono">
          <Navigation className="w-2.5 h-2.5 text-blue-600 animate-pulse" />
          <span>Zoom livre com scroll</span>
        </div>

        {/* Plus / Minus custom zoom side buttons */}
        <div className="absolute top-2 right-2 z-[400] flex flex-col gap-1">
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(z + 1, 19)); }}
            className="w-6 h-6 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs rounded-md flex items-center justify-center text-slate-700 font-bold text-xs select-none hover:text-blue-600 font-mono transition-all"
            title="Aproximar Zoom"
          >
            +
          </button>
          <button 
            type="button"
            onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(z - 1, 5)); }}
            className="w-6 h-6 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs rounded-md flex items-center justify-center text-slate-700 font-bold text-xs select-none hover:text-blue-600 font-mono transition-all"
            title="Diminuir Zoom"
          >
            -
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono px-0.5">
        <span className="flex items-center gap-1">
          Coordenadas: {coords[0].toFixed(4)}, {coords[1].toFixed(4)}
        </span>
        <span className="text-blue-600 font-bold flex items-center gap-1">
          • Movimente e use o scrollwheel para navegar
        </span>
      </div>
    </div>
  );
}
