import { useEffect, useState } from 'react';
import { EmergencyService } from '../types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

const haversineKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const buildQuery = (lat: number, lng: number, radius = 5000) => `
[out:json][timeout:10];
(
  node["amenity"="hospital"](around:${radius},${lat},${lng});
  node["amenity"="police"](around:${radius},${lat},${lng});
);
out body;
`;

export const useEmergencyServices = (lat: number, lng: number, enabled: boolean) => {
  const [services, setServices] = useState<EmergencyService[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const fetch_ = async () => {
      setLoading(true);
      try {
        const res = await fetch(OVERPASS_URL, {
          method: 'POST',
          body: buildQuery(lat, lng)
        });
        const data = await res.json();
        if (cancelled) return;
        const parsed: EmergencyService[] = (data.elements || []).map((el: any) => ({
          id: el.id,
          type: el.tags?.amenity === 'hospital' ? 'hospital' : 'police',
          name: el.tags?.name || (el.tags?.amenity === 'hospital' ? 'Hospital' : 'Police Station'),
          lat: el.lat,
          lng: el.lon,
          distance: haversineKm(lat, lng, el.lat, el.lon)
        }));
        parsed.sort((a, b) => (a.distance ?? 99) - (b.distance ?? 99));
        setServices(parsed.slice(0, 10));
      } catch (_) {
        // silently fail — map still works without services
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetch_();
    return () => { cancelled = true; };
  }, [Math.round(lat * 100) / 100, Math.round(lng * 100) / 100, enabled]);

  return { services, loading };
};
