'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Bike, CarFront, Check, ChevronDown,
  Clock3, Crosshair, ExternalLink, LocateFixed, MapPin, Navigation,
  RefreshCw, ShieldCheck, SlidersHorizontal, Sparkles, X
} from 'lucide-react';

type Place = { id: string; name: string; address: string; lat: number; lon: number };
type Provider = { name: string; domain: string; url: string; category: 'Cab' | 'Auto' | 'Bike'; vehicle: string; base: number; perKm: number; eta: number; logo?: string };
type Ride = Provider & { fare: number; pickup: number; duration: number };

const providers: Provider[] = [
  { name: 'Uber', domain: 'uber.com', url: 'https://m.uber.com/ul/', category: 'Cab', vehicle: 'Go · Mini', base: 45, perKm: 13.5, eta: 5, logo: 'uber' },
  { name: 'Ola', domain: 'olacabs.com', url: 'https://book.olacabs.com/', category: 'Cab', vehicle: 'Mini · Prime', base: 42, perKm: 13, eta: 7, logo: 'ola' },
  { name: 'Rapido', domain: 'rapido.bike', url: 'https://rapido.bike/', category: 'Bike', vehicle: 'Bike · Auto · Cab', base: 20, perKm: 7.5, eta: 4, logo: 'rapido' },
  { name: 'Yatri Sathi', domain: 'yatrisaathi.in', url: 'https://yatrisaathi.in/', category: 'Cab', vehicle: 'Cab · Auto', base: 38, perKm: 11.5, eta: 8, logo: 'yatri-sathi' },
  { name: 'Namma Yatri', domain: 'nammayatri.in', url: 'https://nammayatri.in/', category: 'Auto', vehicle: 'Auto · Cab', base: 30, perKm: 10, eta: 6, logo: 'namma-yatri' },
  { name: 'inDrive', domain: 'indrive.com', url: 'https://indrive.com/', category: 'Cab', vehicle: 'City ride', base: 50, perKm: 12, eta: 9, logo: 'indrive' },
];

const cityPlaces: Place[] = [
  { id:'kol-esplanade',name:'Esplanade',address:'Esplanade, Dharmatala, Kolkata, West Bengal, India',lat:22.5654,lon:88.3517 },
  { id:'kol-howrah',name:'Howrah Railway Station',address:'Howrah Railway Station, Howrah, West Bengal, India',lat:22.5839,lon:88.3428 },
  { id:'kol-airport',name:'Netaji Subhas Chandra Bose International Airport',address:'Jessore Road, Dum Dum, Kolkata, West Bengal, India',lat:22.6547,lon:88.4467 },
  { id:'kol-park',name:'Park Street',address:'Park Street, Kolkata, West Bengal, India',lat:22.5535,lon:88.3520 },
  { id:'kol-saltlake',name:'Salt Lake Sector V',address:'Sector V, Bidhannagar, Kolkata, West Bengal, India',lat:22.5697,lon:88.4332 },
  { id:'kol-newtown',name:'Biswa Bangla Gate',address:'New Town, Kolkata, West Bengal, India',lat:22.575,lon:88.4776 },
  { id:'blr-mg',name:'MG Road',address:'MG Road, Bengaluru, Karnataka, India',lat:12.9756,lon:77.6066 },
  { id:'blr-airport',name:'Kempegowda International Airport',address:'Devanahalli, Bengaluru, Karnataka, India',lat:13.1986,lon:77.7066 },
  { id:'del-india',name:'India Gate',address:'India Gate, New Delhi, Delhi, India',lat:28.6129,lon:77.2295 },
  { id:'del-airport',name:'Indira Gandhi International Airport',address:'Airport Road, New Delhi, Delhi, India',lat:28.5562,lon:77.1 },
  { id:'mum-gateway',name:'Gateway of India',address:'Apollo Bandar, Colaba, Mumbai, Maharashtra, India',lat:18.922,lon:72.8347 },
  { id:'mum-airport',name:'Chhatrapati Shivaji Maharaj International Airport',address:'Sahar, Mumbai, Maharashtra, India',lat:19.0896,lon:72.8656 },
];

function haversine(a: Place,b: Place) {
  const rad=Math.PI/180, dLat=(b.lat-a.lat)*rad, dLon=(b.lon-a.lon)*rad;
  const v=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;
  return 6371*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));
}
function BrandLogo({ provider, large=false }: { provider: Provider; large?: boolean }) {
  const simpleIcon:Record<string,string>={Uber:'uber',inDrive:'indrive'};
  const sources=simpleIcon[provider.name]
    ? ['https://cdn.simpleicons.org/'+simpleIcon[provider.name],'https://www.google.com/s2/favicons?domain='+provider.domain+'&sz=128','https://icons.duckduckgo.com/ip3/'+provider.domain+'.ico']
    : ['https://www.google.com/s2/favicons?domain='+provider.domain+'&sz=128','https://icons.duckduckgo.com/ip3/'+provider.domain+'.ico'];
  const [sourceIndex,setSourceIndex]=useState(0);
  return <span className={'cab-brand-logo'+(large?' cab-brand-logo-large':'')} aria-label={provider.name}>
    <img src={sources[sourceIndex]} alt={provider.name+' logo'} loading="lazy" onError={()=>setSourceIndex(index=>Math.min(index+1,sources.length-1))}/>
  </span>;
}
function usePlaceSearch(query:string) {
  const [items,setItems]=useState<Place[]>([]);
  const [loading,setLoading]=useState(false);
  const [message,setMessage]=useState('');
  useEffect(()=>{
    if(query.trim().length<2){setItems([]);setMessage('');return}
    let active=true;
    const timer=setTimeout(async()=>{
      setLoading(true);setMessage('');
      try {
        const url='https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q='+encodeURIComponent(query);
        const response=await fetch(url,{headers:{'Accept-Language':'en'}});
        if(!response.ok)throw new Error('Place search unavailable');
        const data=await response.json();
        const results:Place[]=data.map((x:any)=>({id:String(x.place_id),name:x.name||String(x.display_name).split(',')[0],address:x.display_name,lat:Number(x.lat),lon:Number(x.lon)}));
        if(active){setItems(results.length?results:cityPlaces.filter(p=>(p.name+' '+p.address).toLowerCase().includes(query.toLowerCase())).slice(0,5));if(!results.length)setMessage('Showing matching saved city places.')}
      } catch {
        if(active){const matches=cityPlaces.filter(p=>(p.name+' '+p.address).toLowerCase().includes(query.toLowerCase())).slice(0,5);setItems(matches);setMessage(matches.length?'Showing saved city suggestions while place search is unavailable.':'Place search is temporarily unavailable. Try a landmark or full address.')}
      } finally {if(active)setLoading(false)}
    },1000);
    return()=>{active=false;clearTimeout(timer)};
  },[query]);
  return {items,loading,message};
}
function PlaceField({label,value,onChange,onSelect,kind,reference,selected}:{label:string;value:string;onChange:(v:string)=>void;onSelect:(p:Place)=>void;kind:'pickup'|'destination';reference:Place|null;selected:Place|null}) {
  const {items,loading,message}=usePlaceSearch(value);
  const [open,setOpen]=useState(false);
  const visible=useMemo(()=>items.filter(x=>x.id!==reference?.id).slice(0,5),[items,reference]);
  return <div className="cab-place-field-wrap">
    <label className="cab-place-field">
      <span className={'cab-place-pin '+kind}>{kind==='pickup'?<LocateFixed size={20}/>:<MapPin size={20}/>}</span>
      <span className="cab-place-copy"><span>{label}</span><input value={value} placeholder={kind==='pickup'?'Enter pickup location':'Where would you like to go?'} onFocus={()=>setOpen(true)} onChange={e=>{onChange(e.target.value);setOpen(true)}} autoComplete="off" /></span>
      {loading&&<RefreshCw className="cab-spin" size={17}/>}
      {!loading&&selected&&<Check className="cab-field-check" size={18}/>}
    </label>
    <AnimatePresence>
      {open&&value.trim().length>=2&&visible.length>0&&<motion.div className="cab-suggestions" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}} transition={{duration:.16}}>
        {visible.map(place=><button type="button" className="cab-suggestion" key={place.id} onMouseDown={e=>e.preventDefault()} onClick={()=>{onSelect(place);setOpen(false)}}>
          <span className="cab-suggestion-pin"><MapPin size={17}/></span><span className="cab-suggestion-text"><strong>{place.name}</strong><small>{place.address}</small></span>
          <span className="cab-suggestion-distance">{reference?haversine(reference,place).toFixed(1)+' km':'Choose'}</span>
        </button>)}
      </motion.div>}
    </AnimatePresence>
    {open&&message&&<p className="cab-search-message">{message}</p>}
  </div>;
}
function RideCard({ride,onChoose,tag}:{ride:Ride;onChoose:()=>void;tag?:string}) {
  return <motion.button type="button" className="cab-ride-card" onClick={onChoose} whileHover={{y:-4}} whileTap={{scale:.99}}>
    <div className="cab-ride-card-top"><BrandLogo provider={ride}/><span className="cab-ride-provider"><strong>{ride.name}</strong><small>{ride.vehicle}</small></span>{tag&&<span className="cab-ride-tag">{tag}</span>}</div>
    <div className="cab-ride-price">₹{Math.round(ride.fare).toLocaleString('en-IN')}</div>
    <div className="cab-ride-meta"><span><Clock3 size={15}/> {ride.pickup} min pickup</span><span><Navigation size={15}/> ~{ride.duration} min trip</span></div>
    <span className="cab-ride-open">View ride details <ArrowUpRight size={16}/></span>
  </motion.button>;
}
export default function ComparePage() {
  const [dark,setDark]=useState(true);
  const [pickup,setPickup]=useState(''); const [destination,setDestination]=useState('');
  const [from,setFrom]=useState<Place|null>(null); const [to,setTo]=useState<Place|null>(null);
  const [route,setRoute]=useState<{km:number;minutes:number;source:string}|null>(null);
  const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  const [sort,setSort]=useState<'recommended'|'cheapest'|'fastest'>('recommended');
  const [filter,setFilter]=useState<'All'|'Cab'|'Auto'|'Bike'>('All');
  const [selected,setSelected]=useState<Ride|null>(null);
  const [locating,setLocating]=useState(false);

  const rides=useMemo<Ride[]>(()=>route?providers.map((p,i)=>({
    ...p,
    fare:Math.max(35,p.base+route.km*p.perKm+(route.km>12?route.km*1.2:0)),
    pickup:p.eta+(route.km>18?2:0),
    duration:route.minutes,
  })):[],[route]);
  const visibleRides=useMemo(()=>{
    const list=rides.filter(r=>filter==='All'||r.category===filter);
    if(sort==='cheapest')list.sort((a,b)=>a.fare-b.fare);
    if(sort==='fastest')list.sort((a,b)=>a.pickup-b.pickup);
    return list;
  },[rides,filter,sort]);
  useEffect(()=>{if(route){requestAnimationFrame(()=>document.getElementById('ride-results')?.scrollIntoView({behavior:'smooth',block:'start'}))}},[route]);
  useEffect(()=>{if(!selected)return;const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setSelected(null)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[selected]);

  const cheapest=rides.length?Math.min(...rides.map(r=>r.fare)):0;
  const fastest=rides.length?Math.min(...rides.map(r=>r.pickup)):0;

  async function useCurrentLocation(){
    setError('');
    if(!navigator.geolocation){setError('Location is not supported by this browser.');return}
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async pos=>{
      const lat=pos.coords.latitude,lon=pos.coords.longitude;
      let place:Place={id:'current-location',name:'Current location',address:lat.toFixed(5)+', '+lon.toFixed(5),lat,lon};
      try{
        const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+lat+'&lon='+lon);
        if(r.ok){const data=await r.json();place={...place,name:data.name||data.address?.suburb||data.address?.road||'Current location',address:data.display_name||place.address}}
      }catch{/* Coordinates remain usable if reverse geocoding is offline. */}
      setFrom(place);setPickup(place.name);setRoute(null);setLocating(false);
    },()=>{setError('Location permission was not granted. You can enter a pickup address instead.');setLocating(false)},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
  }
  function swap(){
    setFrom(to);setTo(from);setPickup(destination);setDestination(pickup);setRoute(null);setError('');
  }
  async function compare(){
    setError('');
    if(!from||!to){setError('Choose both pickup and destination from the address suggestions before comparing.');return}
    if(from.id===to.id){setError('Pickup and destination must be different places.');return}
    setBusy(true);setRoute(null);
    try{
      const url='https://router.project-osrm.org/route/v1/driving/'+from.lon+','+from.lat+';'+to.lon+','+to.lat+'?overview=false&alternatives=false&steps=false';
      const response=await fetch(url);
      if(!response.ok)throw new Error('Routing service unavailable');
      const data=await response.json();
      if(data.code!=='Ok'||!data.routes?.[0])throw new Error('No driving route found');
      setRoute({km:data.routes[0].distance/1000,minutes:Math.max(1,Math.round(data.routes[0].duration/60)),source:'Road route · OSRM'});
    }catch{
      const direct=haversine(from,to);
      if(direct<0.1){setError('These locations are too close to estimate a useful route.');}
      else setRoute({km:direct*1.28,minutes:Math.max(3,Math.round(direct*1.28/22*60)),source:'Approximate route · straight-line fallback'});
    }finally{setBusy(false)}
  }
  function providerLink(ride:Ride){
    if(ride.name==='Uber')return 'https://m.uber.com/ul/?action=setPickup&pickup[latitude]='+from?.lat+'&pickup[longitude]='+from?.lon+'&dropoff[latitude]='+to?.lat+'&dropoff[longitude]='+to?.lon;
    return ride.url;
  }

  return <main className={dark?'cab-compare-v2 dark':'cab-compare-v2 light'}>
    <header className="cab-compare-nav">
      <a href="/" className="cab-compare-wordmark"><span className="cab-wordmark-symbol"><CarFront size={21}/></span><span>CAB <i>/</i> <small>AGGREGATOR PRO</small></span></a>
      <nav><a href="/#how">How it works</a><a href="/#partners">Mobility partners</a><a href="/uptime">System status</a></nav>
      <div className="cab-compare-nav-actions"><button className="cab-theme-toggle" onClick={()=>setDark(!dark)} aria-label="Toggle colour theme">{dark?'☼':'☾'}</button><a href="/" className="cab-nav-back">Back to home <ArrowUpRight size={16}/></a></div>
    </header>

    <section className="cab-compare-hero">
      <a className="cab-back-home" href="/"><ArrowLeft size={16}/> Back to CAB home</a>
      <div className="cab-compare-heading"><span className="cab-kicker"><span/> YOUR JOURNEY, IN ONE VIEW</span><h1>Where are we<br/><em>heading?</em></h1><p>One route. Multiple ways to move. Compare indicative options before you book with your chosen provider.</p></div>
      <motion.section className="cab-booking-panel" layout>
        <div className="cab-panel-top"><div><span className="cab-kicker">PLAN A JOURNEY</span><h2>Set your route</h2></div><span className="cab-secure-note"><ShieldCheck size={16}/> No account needed</span></div>
        <div className="cab-route-inputs">
          <PlaceField label="PICKUP LOCATION" value={pickup} onChange={v=>{setPickup(v);setFrom(null);setRoute(null)}} onSelect={p=>{setFrom(p);setPickup(p.name);setRoute(null)}} kind="pickup" reference={null} selected={from}/>
          <button className="cab-swap-button" onClick={swap} disabled={!from&&!to} aria-label="Swap pickup and destination"><RefreshCw size={17}/></button>
          <PlaceField label="DESTINATION" value={destination} onChange={v=>{setDestination(v);setTo(null);setRoute(null)}} onSelect={p=>{setTo(p);setDestination(p.name);setRoute(null)}} kind="destination" reference={from} selected={to}/>
        </div>
        <div className="cab-booking-actions"><button className="cab-location-button" onClick={useCurrentLocation} disabled={locating}><Crosshair size={18}/>{locating?'Finding your location…':'Use my current location'}</button><button className="cab-compare-button" onClick={compare} disabled={busy}>{busy?'Calculating your route…':'Compare ride options'} {busy?<RefreshCw className="cab-spin" size={18}/>:<ArrowRight size={19}/>}</button></div>
        {error&&<p className="cab-form-error" role="alert">{error}</p>}
        <p className="cab-privacy-note"><ShieldCheck size={15}/> Your location is used only to calculate this journey. No account or saved trip history.</p>
      </motion.section>
      <div className="cab-compare-trust"><span><Check size={15}/> Address suggestions</span><span><Check size={15}/> Route distance & duration</span><span><Check size={15}/> Six mobility services</span></div>
    </section>

    <AnimatePresence>
      {busy&&<motion.div className="cab-results-loading" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><span className="cab-loading-line"/><span>Finding the best route for your journey…</span><div className="cab-skeleton-grid">{[1,2,3].map(n=><div className="cab-skeleton" key={n}/>)}</div></motion.div>}
      {route&&!busy&&<motion.section className="cab-results-section" id="ride-results" initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} exit={{opacity:0,y:10}}>
        <div className="cab-results-heading"><div><span className="cab-kicker">YOUR COMPARISON</span><h2>Ride options, <em>side by side.</em></h2><p>{from?.name} <ArrowRight size={14}/> {to?.name}</p></div><div className="cab-route-metrics"><span><Navigation size={17}/><b>{route.km.toFixed(1)} km</b><small>Road distance</small></span><span><Clock3 size={17}/><b>{route.minutes} min</b><small>Estimated journey</small></span></div></div>
        <div className="cab-filter-bar"><div className="cab-filter-tabs">{(['All','Cab','Auto','Bike'] as const).map(x=><button key={x} className={filter===x?'active':''} onClick={()=>setFilter(x)}>{x}</button>)}</div><label className="cab-sort-select"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="recommended">Recommended</option><option value="cheapest">Lowest estimate</option><option value="fastest">Fastest pickup</option></select><ChevronDown size={15}/></label></div>
        <div className="cab-ride-grid">{visibleRides.map(ride=><RideCard key={ride.name} ride={ride} onChoose={()=>setSelected(ride)} tag={ride.fare===cheapest?'Best value':ride.pickup===fastest?'Fastest pickup':undefined}/>)}</div>
        {visibleRides.length===0&&<p className="cab-empty-state">No options in this category for the selected route.</p>}
        <p className="cab-estimate-disclaimer">Indicative estimates only. These are independent route-based calculations, not live quotes or availability from providers. Traffic, vehicle selection, surge pricing and final fares are confirmed in each provider’s app. {route.source}.</p>
      </motion.section>}
    </AnimatePresence>

    <section className="cab-provider-directory"><div><span className="cab-kicker">THE MOBILITY NETWORK</span><h2>Six services.<br/><em>One starting point.</em></h2><p>Choose a provider to continue to its official booking experience.</p></div><div className="cab-provider-grid">{providers.map(p=><a href={p.url} target="_blank" rel="noreferrer" className="cab-provider-tile" key={p.name}><BrandLogo provider={p} large/><span><b>{p.name}</b><small>{p.category} · {p.vehicle}</small></span><ExternalLink size={17}/></a>)}</div></section>

    <footer className="cab-compare-footer"><a href="/" className="cab-compare-wordmark"><span className="cab-wordmark-symbol"><CarFront size={20}/></span><span>CAB <i>/</i> <small>AGGREGATOR PRO</small></span></a><span>© {new Date().getFullYear()} CAB Aggregator Pro · Independent mobility comparison concept.</span><a href="https://arpan.indevs.in/" target="_blank" rel="noreferrer">Developed by Arpan <ArrowUpRight size={14}/></a></footer>

    <AnimatePresence>
      {selected&&<motion.div className="cab-modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}><motion.section className="cab-ride-modal" initial={{opacity:0,y:20,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.98}} role="dialog" aria-modal="true" aria-labelledby="cab-modal-title">
        <button className="cab-modal-close" onClick={()=>setSelected(null)} aria-label="Close ride details"><X size={19}/></button>
        <span className="cab-kicker">RIDE OPTION DETAILS</span><div className="cab-modal-provider"><BrandLogo provider={selected} large/><div><h2 id="cab-modal-title">{selected.name}</h2><p>{selected.vehicle}</p></div></div>
        <div className="cab-modal-route"><div><i/><span><small>PICKUP</small><b>{from?.name}</b></span></div><div><i/><span><small>DESTINATION</small><b>{to?.name}</b></span></div></div>
        <div className="cab-modal-breakdown"><div><span>Indicative ride estimate</span><b>₹{Math.round(selected.fare).toLocaleString('en-IN')}</b></div><div><span>Estimated pickup</span><b>{selected.pickup} min</b></div><div><span>Journey distance</span><b>{route?.km.toFixed(1)} km</b></div><div><span>Journey duration</span><b>{route?.minutes} min</b></div></div>
        <p className="cab-modal-disclaimer">This is an independent estimate, not a confirmed fare. The provider will show current availability and final pricing.</p>
        <a className="cab-modal-book" href={providerLink(selected)} target="_blank" rel="noreferrer">Continue to {selected.name} <ArrowUpRight size={18}/></a>
      </motion.section></motion.div>}
    </AnimatePresence>
  </main>;
}
