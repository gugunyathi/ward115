import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { center, outerRing, type Coordinate } from '@/lib/ward';

export default function WardMap({ point }: { point: Coordinate | null }) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.CircleMarker | null>(null);
  useEffect(() => {
    if (!host.current) return;
    const m = L.map(host.current, { scrollWheelZoom: false }).setView([center[1], center[0]], 13);
    map.current = m;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(m);
    const token = getComputedStyle(document.documentElement);
    const polygon = L.polygon(outerRing.map(p => [p[1], p[0]] as L.LatLngTuple), { color: token.getPropertyValue('--forest').trim(), fillColor: token.getPropertyValue('--sage').trim(), fillOpacity: .22, weight: 2 }).addTo(m);
    m.fitBounds(polygon.getBounds(), { padding: [25, 25] });
    const observer = new ResizeObserver(() => m.invalidateSize()); observer.observe(host.current);
    return () => { observer.disconnect(); m.remove(); map.current = null; marker.current = null; };
  }, []);
  useEffect(() => {
    const m = map.current;
    if (!m || !point) return;
    marker.current?.remove();
    marker.current = L.circleMarker([point[1], point[0]], { radius: 7, className: 'address-marker' }).addTo(m).bindPopup('Address lookup location').openPopup();
    m.setView([point[1], point[0]], 15);
  }, [point]);
  return <div ref={host} className="ward-street-map" aria-label="Interactive Ward 115 street map" />;
}