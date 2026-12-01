import { lazy, Suspense, useState, type FormEvent } from 'react';
import { ClientOnly } from '@tanstack/react-router';
import { ArrowUpRight, Search, Plus, LoaderCircle, Map, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BoundaryArt } from './BoundaryArt';
import { ward, center, isInWard, type Coordinate } from '@/lib/ward';

const WardMap = lazy(() => import('./WardMap'));
type Place = { display_name: string; lon: string; lat: string };

export function GeographicExperience() {
  const [active, setActive] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [places, setPlaces] = useState<Place[]>([]);
  const [point, setPoint] = useState<Coordinate | null>(null);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  async function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!query.trim() || loading) return;
    setLoading(true); setPlaces([]); setResult(''); setError(''); setPoint(null);
    try {
      const params = new URLSearchParams({ q: `${query.trim()}, Johannesburg, South Africa`, format: 'jsonv2', countrycodes: 'za', limit: '5', addressdetails: '1' });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, { signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error('Lookup unavailable');
      const data: unknown = await response.json();
      const options = Array.isArray(data) ? data.filter((p): p is Place => typeof p === 'object' && p !== null && typeof p['display_name'] === 'string' && typeof p['lat'] === 'string' && typeof p['lon'] === 'string') : [];
      setPlaces(options);
      if (!options.length) setError('No matching address found. Try a street number, street name and suburb, or use the official ward finder.');
    } catch { setError('Address lookup is unavailable right now. You can still check your address with the official ward finder.'); }
    finally { setLoading(false); }
  }
  function select(place: Place) {
    const coordinate: Coordinate = [Number(place.lon), Number(place.lat)];
    if (!coordinate.every(Number.isFinite)) return;
    setPoint(coordinate); setActive(true); setPlaces([]);
    setResult(isInWard(coordinate) ? 'This location falls within the MDB 2026 Ward 115 boundary.' : 'This location falls outside the MDB 2026 Ward 115 boundary.');
  }
  return <section id="explore" className="geography-section light-section">
    <div className="section-shell">
      <div className="section-heading reveal"><div><span className="eyebrow">01 / A sense of place</span><h2>Your neighbourhood.<br /><em>A new perspective.</em></h2></div><p>Five neighbourhoods. One shared connection.<br />Explore the geography that brings us together.</p></div>
      <div className="geography-layout reveal">
        <div className={`geographic-map ${active ? 'is-active' : ''}`}>
          {active ? <ClientOnly fallback={<BoundaryArt />}><Suspense fallback={<BoundaryArt />}><WardMap point={point} /></Suspense></ClientOnly> : <><BoundaryArt /><div className="map-wordmark">115<span>JOHANNESBURG</span></div><div className="map-coordinate mono">{Math.abs(center[1]).toFixed(4)}° S / {center[0].toFixed(4)}° E</div></>}
          <div className="map-controls"><span className="mono">MDB / WARD 79800115</span><Button variant="outline" size="sm" onClick={() => setActive(!active)}>{active ? <X /> : <Plus />}{active ? 'Boundary view' : 'Explore street map'}</Button></div>
        </div>
        <div className="address-panel">
          <span className="eyebrow">Find your connection</span><h3>Are you in<br /><em>Ward 115?</em></h3>
          <form onSubmit={search}><label htmlFor="address">Street address & suburb</label><div className="address-input"><Map size={18} /><input id="address" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. 10 Main Road, a suburb" required autoComplete="street-address" /></div><p className="fine-print">Street and suburb only. Your lookup is sent to OpenStreetMap. Don’t include your name or unit number.</p><Button type="submit" className="civic-button w-full" disabled={loading}>{loading ? <LoaderCircle className="animate-spin" /> : <Search />}{loading ? 'Checking address…' : 'Check my address'}</Button></form>
          <div aria-live="polite">{error && <p className="lookup-message">{error}</p>}{result && <p className="lookup-message">{result}</p>}</div>
          {places.length > 0 && <ul className="address-results">{places.map((place, i) => <li key={`${place.lat}-${place.lon}-${i}`}><Button variant="ghost" onClick={() => select(place)}>{place.display_name}<ArrowUpRight /></Button></li>)}</ul>}
          <p className="fine-print">Geographic guide, not official address verification. Boundary source: Municipal Demarcation Board, Wards 2026.</p>
          <Button variant="link" asChild className="text-link"><a href={ward.finder} target="_blank" rel="noreferrer">Official ward finder <ArrowUpRight /></a></Button>
        </div>
      </div>
      <div className="map-bottom"><span className="mono">BOUNDARY DATA © MUNICIPAL DEMARCATION BOARD</span><div><a href={ward.boundarySource} target="_blank" rel="noreferrer">MDB Wards 2026 <ArrowUpRight size={14} /></a><a href={ward.boundaryPdf} target="_blank" rel="noreferrer">Official boundary PDF <ArrowUpRight size={14} /></a></div></div>
      <div className="neighbourhood-index">{ward.neighbourhoods.map((name, i) => <span key={name}><small className="mono">0{i + 1}</small>{name}</span>)}</div>
    </div>
  </section>;
}