import boundary from './ward-boundary.json';

export type Coordinate = [number, number];
export const ward = {
  name: 'Ward 115', number: '115', city: 'Johannesburg', poweredBy: 'Signal Desk',
  councillor: { name: 'Mark van der Merwe', portrait: '/images/councillor-portrait.jpg' },
  join: 'https://wa.me/27733554191?text=JOIN115',
  finder: 'https://arcg.is/jOKyf0',
  boundarySource: boundary.sourceUrl,
  boundaryPdf: 'https://www.demarcation.org.za/wp-content/uploads/2025/12/473-17-12-2025-GautengDem.pdf',
  privacy: 'https://www.signaldesk.co.za/privacy-policy',
  setup: 'https://www.signaldesk.co.za/setup',
  dashboard: 'https://www.signaldesk.co.za/dashboard/councillor',
  neighbourhoods: ['Fourways', 'Douglasdale', 'Craigavon', 'Jukskei Park', 'Bloubosrand'],
};
export const services = [
  { id: 'electricity', title: 'Electricity', provider: 'City Power', description: 'Power outages & electrical faults', href: 'https://joburg.org.za/services_/electricity/Pages/log-a-fault.aspx', logo: '/images/logos/city-power.png' },
  { id: 'water', title: 'Water & sanitation', provider: 'Joburg Water', description: 'Water outages, leaks & sewer faults', href: 'https://joburg.org.za/services_/waterandsanitation/Pages/log-a-fault.aspx', logo: '/images/logos/joburg-water.png' },
  { id: 'roads', title: 'Roads & traffic signals', provider: 'Johannesburg Roads Agency', description: 'Potholes, traffic signals & stormwater', href: 'https://joburg.org.za/services_/Pages/Call%20Centre/Log-your-query.aspx', logo: '/images/logos/jra.png' },
  { id: 'waste', title: 'Refuse & waste', provider: 'Pikitup', description: 'Missed collections & illegal dumping', href: 'https://joburg.org.za/services_/Pages/Call%20Centre/Log-your-query.aspx', logo: '/images/logos/pikitup.png' },
  { id: 'other', title: 'Other municipal services', provider: 'City of Johannesburg', description: 'Other City service queries', href: 'https://joburg.org.za/services_/Pages/Call%20Centre/Log-your-query.aspx', logo: '/images/logos/city-of-joburg.jpg' },
] as const;
export type ServiceId = typeof services[number]['id'];

export const rings: Coordinate[][] = boundary.geometry.coordinates.map(ring => ring.flatMap(point => {
  const [x, y] = point;
  return typeof x === 'number' && typeof y === 'number' ? [[x, y] as Coordinate] : [];
}));
export const outerRing = rings[0] ?? [];
const xs = outerRing.map(p => p[0]);
const ys = outerRing.map(p => p[1]);
export const extent = { west: Math.min(...xs), east: Math.max(...xs), south: Math.min(...ys), north: Math.max(...ys) };
export const center: Coordinate = [(extent.west + extent.east) / 2, (extent.north + extent.south) / 2];

function inRing(point: Coordinate, ring: Coordinate[]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]; const b = ring[j];
    if (!a || !b) continue;
    // Boundary points count as within the geographic guide.
    const cross = (x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0]);
    if (Math.abs(cross) < 1e-12 && x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]) && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1])) return true;
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
export function isInWard(point: Coordinate): boolean {
  return inRing(point, outerRing) && !rings.slice(1).some(ring => inRing(point, ring));
}
export function boundaryPath(): string {
  return outerRing.map(([lon, lat], i) => `${i ? 'L' : 'M'}${((lon - extent.west) / (extent.east - extent.west) * 600 + 100).toFixed(1)},${((extent.north - lat) / (extent.north - extent.south) * 580 + 100).toFixed(1)}`).join(' ') + ' Z';
}