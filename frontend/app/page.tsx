'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { ArrowDownUp, ArrowRight, AudioLines, CarFront, Check, ChevronDown, Clock3, Compass, Crosshair, MapPin, Moon, Navigation, Route, Search, ShieldCheck, Sparkles, Sun, Volume2, VolumeX, Zap } from 'lucide-react';

type Place = { name: string; lat: number; lon: number };
type RouteInfo = { distance: number; duration: number; geometry?: { coordinates: [number, number][] } };
type Ride = { name: string; type: string; price: number; eta: number; color: string; link: string; note: string };
const JourneyMap = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="map-loading">Preparing your live map…</div> });

const providers = [
  { name: 'Uber', type: 'Go', base: 48, perKm: 13, eta: 4, color: '#f5f5f5', link: 'https://m.uber.com/ul/' },
  { name: 'Ola', type: 'Mini', base: 42, perKm: 12, eta: 6, color: '#8be28d', link: 'https://book.olacabs.com/' },
  { name: 'Rapido', type: 'Bike', base: 24, perKm: 8, eta: 3, color: '#f5c65c', link: 'https://rapido.bike/' },
  { name: 'Uber', type: 'Sedan', base: 76, perKm: 17, eta: 7, color: '#c2b5ff', link: 'https://m.uber.com/ul/' }
];

function money(value: number) { return '₹' + Math.round(value).toLocaleString('en-IN'); }
function sound() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx(); const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(760, ctx.currentTime + .07);
    gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .12);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .13);
  } catch {}
}

async function geocode(query: string): Promise<Place> {
  const response = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=' + encodeURIComponent(query));
  if (!response.ok) throw new Error('Location search is unavailable. Please try again.');
  const data = await response.json();
  if (!data[0]) throw new Error('We could not find that place. Try a nearby landmark or full address.');
  return { name: data[0].display_name.split(',').slice(0, 2).join(','), lat: Number(data[0].lat), lon: Number(data[0].lon) };
}

export default function Home() {
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [pickupPlace, setPickupPlace] = useState<Place | null>(null);
  const [dropPlace, setDropPlace] = useState<Place | null>(null);
  const [route, setRoute] = useState<RouteInfo | null>(null);
  const [rides, setRides] = useState<Ride[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dark, setDark] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'lowest' | 'fastest'>('all');
  const [recent, setRecent] = useState<string[]>([]);
  const [showRecent, setShowRecent] = useState(false);

  useEffect(() => {
    try { setRecent(JSON.parse(localStorage.getItem('cab-recent') || '[]')); } catch {}
  }, []);

  const sortedRides = useMemo(() => {
    if (activeTab === 'lowest') return [...rides].sort((a,b) => a.price-b.price);
    if (activeTab === 'fastest') return [...rides].sort((a,b) => a.eta-b.eta);
    return rides;
  }, [rides, activeTab]);

  async function useCurrentLocation() {
    setError('');
    if (!navigator.geolocation) { setError('Location access is not supported by this browser.'); return; }
    navigator.geolocation.getCurrentPosition(async p => {
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${p.coords.latitude}&lon=${p.coords.longitude}`);
        const d = await r.json(); const name = d.display_name?.split(',').slice(0,3).join(',') || 'Current location';
        setPickup(name); setPickupPlace({ name, lat: p.coords.latitude, lon: p.coords.longitude });
        if (soundOn) sound();
      } catch { setError('Could not resolve your current location.'); }
    }, () => setError('Location permission was not granted. You can enter your pickup manually.'));
  }

  async function compare() {
    if (!pickup.trim() || !dropoff.trim()) { setError('Add both pickup and destination to compare rides.'); return; }
    setBusy(true); setError(''); setRoute(null); setRides([]);
    try {
      const [a,b] = await Promise.all([pickupPlace || geocode(pickup), dropPlace || geocode(dropoff)]);
      setPickupPlace(a); setDropPlace(b);
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson&alternatives=true&steps=false`);
      if (!r.ok) throw new Error('Live route service is unavailable right now.');
      const data = await r.json();
      if (!data.routes?.[0]) throw new Error('No drivable route was found between these locations.');
      const best = data.routes[0] as RouteInfo; setRoute(best);
      const km = best.distance / 1000;
      const estimates = providers.map(p => ({ name:p.name, type:p.type, price:p.base + km*p.perKm, eta:p.eta + Math.round(best.duration/60*.08), color:p.color, link:p.link, note:'Indicative estimate' }));
      setRides(estimates);
      const label = a.name + ' → ' + b.name;
      const next = [label, ...recent.filter(x=>x!==label)].slice(0,4);
      setRecent(next); localStorage.setItem('cab-recent', JSON.stringify(next));
      if (soundOn) sound();
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }

  function swap() {
    setPickup(dropoff); setDropoff(pickup); setPickupPlace(dropPlace); setDropPlace(pickupPlace);
    if (soundOn) sound();
  }

  return (
    <main className={dark ? 'app dark' : 'app light'}>
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="nav">
        <a className="brand" href="#"><span className="brand-mark"><AudioLines size={19}/></span><span>CAB<span className="slash"> /</span></span></a>
        <div className="nav-center"><span className="live-dot"/><span>Mobility, made clearer.</span></div>
        <div className="nav-actions">
          <button className="icon-button" aria-label="Toggle sound" onClick={()=>setSoundOn(!soundOn)}>{soundOn?<Volume2 size={17}/>:<VolumeX size={17}/>}</button>
          <button className="icon-button" aria-label="Toggle theme" onClick={()=>setDark(!dark)}>{dark?<Sun size={17}/>:<Moon size={17}/>}</button>
          <span className="nav-pill"><span className="status-dot"/> System ready</span>
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line"/> THE CITY, AT YOUR PACE <Sparkles size={13}/></div>
        <h1>Every journey.<br/><span>Better understood.</span></h1>
        <p className="hero-copy">Compare your ride options in one calm, clear space.<br className="desktop-break"/> Find a route. See the estimate. Choose what moves you.</p>
      </section>

      <section className="workspace">
        <div className="search-panel glass">
          <div className="panel-top"><div><span className="mini-label">YOUR JOURNEY</span><h2>Where to?</h2></div><span className="secure"><ShieldCheck size={14}/> Private by design</span></div>
          <div className="location-fields">
            <div className="field-rail"><span className="rail-origin"/><span className="rail-line"/><span className="rail-destination"/></div>
            <div className="field-stack">
              <label className="location-field"><span className="field-caption">PICKUP</span><input value={pickup} onChange={e=>{setPickup(e.target.value);setPickupPlace(null)}} onKeyDown={e=>e.key==='Enter'&&compare()} placeholder="Current location or address"/><button type="button" onClick={useCurrentLocation} title="Use current location"><Crosshair size={17}/></button></label>
              <div className="field-divider"/>
              <label className="location-field"><span className="field-caption">DESTINATION</span><input value={dropoff} onChange={e=>{setDropoff(e.target.value);setDropPlace(null)}} onKeyDown={e=>e.key==='Enter'&&compare()} placeholder="Where are you heading?"/><MapPin size={17} className="destination-icon"/></label>
            </div>
            <button className="swap-button" onClick={swap} title="Swap locations"><ArrowDownUp size={16}/></button>
          </div>
          <div className="search-footer"><button className="recent-trigger" onClick={()=>setShowRecent(!showRecent)}><Clock3 size={14}/> Recent journeys <ChevronDown size={13}/></button><button className="compare-button" onClick={compare} disabled={busy}>{busy?<><span className="spinner"/> Finding your route</>:<>Compare rides <ArrowRight size={17}/></>}</button></div>
          {showRecent && <div className="recent-list">{recent.length?recent.map((r,i)=><button key={i} onClick={()=>{const parts=r.split(' → ');setPickup(parts[0]);setDropoff(parts.slice(1).join(' → '));setShowRecent(false)}}><Clock3 size={13}/>{r}</button>):<span>No recent journeys yet.</span>}</div>}
          {error && <p className="error-message">{error}</p>}
        </div>

        <div className="side-note"><div className="note-icon"><Zap size={16}/></div><div><strong>One search. More perspective.</strong><span>Route intelligence and clear fare estimates, without the noise.</span></div></div>
      </section>

      {route && <section className="results">
        <div className="results-heading"><div><span className="mini-label">YOUR ROUTE</span><h2>Here’s what the journey looks like.</h2></div><span className="route-live"><span className="live-dot"/> Route calculated</span></div>
        <div className="route-summary glass"><div className="route-visual"><div className="route-track"><span/><i/><span/></div><div className="route-place"><small>FROM</small><strong>{pickupPlace?.name}</strong></div><div className="route-place"><small>TO</small><strong>{dropPlace?.name}</strong></div></div><div className="route-metrics"><div><Route size={16}/><strong>{(route.distance/1000).toFixed(1)} km</strong><small>Route distance</small></div><div><Clock3 size={16}/><strong>{Math.max(1,Math.round(route.duration/60))} min</strong><small>Drive time</small></div></div></div>
        <div className="map-section-heading"><div><span className="mini-label">THE ROUTE, ON THE MAP</span><h2>See the way ahead.</h2><p>Explore the road route between your selected places.</p></div><a className="map-directions" href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(dropoff)}&travelmode=driving`} target="_blank" rel="noreferrer">Open directions <ArrowRight size={14}/></a></div><JourneyMap pickup={pickupPlace!} destination={dropPlace!} coordinates={route.geometry?.coordinates || []} /><div className="results-heading ride-heading"><div><span className="mini-label">RIDE OPTIONS</span><h2>Choose your way.</h2></div><div className="filters"><button className={activeTab==='all'?'selected':''} onClick={()=>setActiveTab('all')}>Recommended</button><button className={activeTab==='lowest'?'selected':''} onClick={()=>setActiveTab('lowest')}>Lowest fare</button><button className={activeTab==='fastest'?'selected':''} onClick={()=>setActiveTab('fastest')}>Fastest pickup</button></div></div>
        <div className="ride-grid">{sortedRides.map((ride,i)=><article className="ride-card glass" key={ride.name+ride.type}><div className="ride-card-top"><div className="ride-icon" style={{'--ride-color':ride.color} as React.CSSProperties}><CarFront size={22}/></div><span className="estimate-tag">ESTIMATE</span></div><div className="ride-name"><h3>{ride.name}</h3><span>{ride.type}</span></div><div className="ride-price">{money(ride.price)}<small> approx.</small></div><div className="ride-meta"><span><Clock3 size={14}/> {ride.eta} min pickup</span><span>{ride.note}</span></div><a className="book-link" href={ride.link} target="_blank" rel="noreferrer">Continue with {ride.name} <ArrowRight size={15}/></a></article>)}</div>
        <p className="disclaimer">Fare figures are indicative calculations, not live quotes from ride providers. Final pricing, availability and pickup times are confirmed in the provider app. Route data by OpenStreetMap and OSRM.</p>
      </section>}

      {!route && <section className="feature-strip"><div className="feature"><span><Navigation size={17}/></span><div><strong>Route-aware</strong><small>Real road distance</small></div></div><div className="feature"><span><Compass size={17}/></span><div><strong>Compare clearly</strong><small>Options side by side</small></div></div><div className="feature"><span><ShieldCheck size={17}/></span><div><strong>No surprises</strong><small>Estimates labelled honestly</small></div></div></section>}

      <footer className="footer"><div className="footer-brand"><span className="brand-mark"><AudioLines size={16}/></span><strong>CAB<span className="slash"> /</span></strong></div><span>Thoughtful journeys start here.</span><span className="footer-credit">Made with care by <b>Arpan.</b></span></footer>
      <div className="bottom-glow"/>
    </main>
  );
}
