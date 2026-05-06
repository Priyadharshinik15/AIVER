import { useEffect, useRef } from 'react';

const loadScript = (src: string) => {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src='${src}']`)) return resolve();
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google Maps failed to load'));
    document.body.appendChild(script);
  });
};

const MapPreview = ({ lat, lng }: { lat: number; lng: number }) => {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_KEY;
    if (!key || !mapRef.current) return;
    loadScript(`https://maps.googleapis.com/maps/api/js?key=${key}`).then(() => {
      if (mapRef.current && (window as any).google) {
        const map = new (window as any).google.maps.Map(mapRef.current, {
          center: { lat, lng },
          zoom: 14,
          disableDefaultUI: true,
          styles: [{ featureType: 'poi', stylers: [{ visibility: 'off' }] }]
        });
        new (window as any).google.maps.Marker({ position: { lat, lng }, map });
      }
    });
  }, [lat, lng]);

  return (
    <div className="h-48 overflow-hidden rounded-3xl border border-slate-800 bg-slate-950">
      <div ref={mapRef} className="h-full w-full" />
    </div>
  );
};

export default MapPreview;
