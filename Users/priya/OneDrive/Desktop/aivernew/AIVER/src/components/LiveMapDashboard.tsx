import { useEffect, useRef } from 'react';
import type { Map as LeafletMap, Marker, Polyline, Circle } from 'leaflet';
import { EmergencyService, RiskStatus } from '../types';

interface Props {
  lat: number;
  lng: number;
  accidentLat?: number;
  accidentLng?: number;
  services: EmergencyService[];
  status: RiskStatus;
}

let L: typeof import('leaflet') | null = null;
const loadLeaflet = async () => {
  if (L) return L;
  L = await import('leaflet');
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
  return L;
};

// Pulsing user marker HTML
const userMarkerHtml = () => `
  <div style="position:relative;width:24px;height:24px">
    <div style="position:absolute;inset:0;border-radius:50%;background:#00d4ff;opacity:0.25;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite"></div>
    <div style="position:absolute;inset:4px;border-radius:50%;background:#00d4ff;border:2px solid #fff;box-shadow:0 0 12px #00d4ff,0 0 24px #00d4ff66"></div>
  </div>`;

// Accident shockwave marker HTML
const accidentMarkerHtml = () => `
  <div style="position:relative;width:48px;height:48px">
    <div style="position:absolute;inset:0;border-radius:50%;border:2px solid #ff2d55;opacity:0.6;animation:ping 1s cubic-bezier(0,0,0.2,1) infinite"></div>
    <div style="position:absolute;inset:8px;border-radius:50%;border:2px solid #ff2d55;opacity:0.8;animation:ping 1s cubic-bezier(0,0,0.2,1) infinite;animation-delay:0.3s"></div>
    <div style="position:absolute;inset:16px;border-radius:50%;background:#ff2d55;box-shadow:0 0 20px #ff2d55,0 0 40px #ff2d5566"></div>
  </div>`;

const serviceHtml = (type: 'hospital' | 'police') => {
  const isH = type === 'hospital';
  const color = isH ? '#00ff88' : '#818cf8';
  const icon  = isH ? '✚' : '⬡';
  return `<div style="width:32px;height:32px;border-radius:6px;background:${color}22;border:1.5px solid ${color};display:flex;align-items:center;justify-content:center;font-size:14px;color:${color};box-shadow:0 0 12px ${color}66;font-weight:bold">${icon}</div>`;
};

const LiveMapDashboard = ({ lat, lng, accidentLat, accidentLng, services, status }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<LeafletMap | null>(null);
  const userRef      = useRef<Marker | null>(null);
  const accidentRef  = useRef<Marker | null>(null);
  const shockRef     = useRef<Circle | null>(null);
  const svcMarkersRef = useRef<Marker[]>([]);
  const routesRef     = useRef<Polyline[]>([]);

  // init
  useEffect(() => {
    if (!containerRef.current) return;
    let dead = false;
    loadLeaflet().then((Lf) => {
      if (dead || !containerRef.current || mapRef.current) return;
      const map = Lf.map(containerRef.current, {
        center: [lat, lng], zoom: 14,
        zoomControl: false, attributionControl: true,
      });
      // Dark OSM tiles
      Lf.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OSM</a>',
        maxZoom: 19,
      }).addTo(map);
      mapRef.current = map;

      userRef.current = Lf.marker([lat, lng], {
        icon: Lf.divIcon({ className: '', html: userMarkerHtml(), iconSize: [24, 24], iconAnchor: [12, 12] }),
        zIndexOffset: 1000,
      }).addTo(map).bindPopup('<b style="color:#00d4ff">📍 Vehicle Location</b>');
    });
    return () => {
      dead = true;
      mapRef.current?.remove();
      mapRef.current = null;
      userRef.current = null;
      accidentRef.current = null;
      shockRef.current = null;
      svcMarkersRef.current = [];
      routesRef.current = [];
    };
  }, []);

  // track user position
  useEffect(() => {
    if (!mapRef.current || !userRef.current) return;
    userRef.current.setLatLng([lat, lng]);
    if (status === 'NORMAL') mapRef.current.panTo([lat, lng], { animate: true, duration: 0.8 });
  }, [lat, lng]);

  // accident marker + shockwave
  useEffect(() => {
    if (!mapRef.current) return;
    loadLeaflet().then((Lf) => {
      accidentRef.current?.remove();
      shockRef.current?.remove();
      accidentRef.current = null;
      shockRef.current = null;

      if (accidentLat !== undefined && accidentLng !== undefined) {
        accidentRef.current = Lf.marker([accidentLat, accidentLng], {
          icon: Lf.divIcon({ className: '', html: accidentMarkerHtml(), iconSize: [48, 48], iconAnchor: [24, 24] }),
          zIndexOffset: 2000,
        }).addTo(mapRef.current!).bindPopup('<b style="color:#ff2d55">🚨 Accident Detected</b>');

        shockRef.current = Lf.circle([accidentLat, accidentLng], {
          radius: 300, color: '#ff2d55', fillColor: '#ff2d55',
          fillOpacity: 0.06, weight: 1.5, dashArray: '4 4',
        }).addTo(mapRef.current!);

        mapRef.current!.flyTo([accidentLat, accidentLng], 15, { duration: 1.5 });
      }
    });
  }, [accidentLat, accidentLng]);

  // service markers + neon routes
  useEffect(() => {
    if (!mapRef.current) return;
    loadLeaflet().then((Lf) => {
      svcMarkersRef.current.forEach((m) => m.remove());
      routesRef.current.forEach((l) => l.remove());
      svcMarkersRef.current = [];
      routesRef.current = [];

      const oLat = accidentLat ?? lat;
      const oLng = accidentLng ?? lng;

      services.forEach((svc) => {
        const isH  = svc.type === 'hospital';
        const color = isH ? '#00ff88' : '#818cf8';

        const m = Lf.marker([svc.lat, svc.lng], {
          icon: Lf.divIcon({ className: '', html: serviceHtml(svc.type), iconSize: [32, 32], iconAnchor: [16, 16] }),
        }).addTo(mapRef.current!)
          .bindPopup(`<b style="color:${color}">${isH ? '🏥' : '🚓'} ${svc.name}</b><br/><span style="color:#94a3b8">${svc.distance?.toFixed(2)} km</span>`);
        svcMarkersRef.current.push(m);

        const line = Lf.polyline([[oLat, oLng], [svc.lat, svc.lng]], {
          color, weight: 2, opacity: 0.7, dashArray: '8 6',
        }).addTo(mapRef.current!);
        routesRef.current.push(line);
      });
    });
  }, [services, accidentLat, accidentLng, lat, lng]);

  const borderGlow =
    status === 'HIGH'   ? '0 0 0 2px #ff2d55, 0 0 30px #ff2d5544' :
    status === 'MEDIUM' ? '0 0 0 2px #ffb800, 0 0 20px #ffb80033' :
                          '0 0 0 1px rgba(0,212,255,0.2)';

  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{ height: 380, boxShadow: borderGlow, transition: 'box-shadow 0.5s' }}
    >
      <div ref={containerRef} className="h-full w-full" />

      {/* Radar sweep overlay */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="radar-sweep absolute rounded-full"
          style={{ width: 320, height: 320, opacity: 0.35 }}
        />
        {/* concentric rings */}
        {[80, 140, 200, 260].map((r) => (
          <div
            key={r}
            className="absolute rounded-full border"
            style={{ width: r, height: r, borderColor: 'rgba(0,255,136,0.08)' }}
          />
        ))}
      </div>

      {/* Corner HUD decorations */}
      <div className="pointer-events-none absolute left-3 top-3 text-[9px] font-mono text-cyber-blue/60 uppercase tracking-widest">
        <div style={{ color: '#00d4ff66' }}>◈ LIVE RADAR</div>
      </div>
      <div className="pointer-events-none absolute right-3 top-3 text-[9px] font-mono uppercase tracking-widest" style={{ color: '#00d4ff44' }}>
        OSM ◈
      </div>

      {/* HIGH alert pulse border */}
      {status === 'HIGH' && (
        <div className="pointer-events-none absolute inset-0 rounded-2xl animate-glow-pulse" style={{ border: '2px solid #ff2d55' }} />
      )}
    </div>
  );
};

export default LiveMapDashboard;
