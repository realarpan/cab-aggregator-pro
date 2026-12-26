'use client';

import { useCallback, useEffect, useState } from 'react';
import { Activity, ArrowLeft, ArrowUpRight, CheckCircle2, Clock3, ExternalLink, Globe2, MapPin, RefreshCw, Route, ShieldCheck, Smartphone, XCircle } from 'lucide-react';

type Probe={state:'checking'|'online'|'offline';latency:number|null;checkedAt:string|null};
const services=[
 {id:'places',name:'Place discovery',detail:'OpenStreetMap · Nominatim',description:'Powers address autocomplete and reverse geocoding for pickup and destination fields.',icon:MapPin},
 {id:'routing',name:'Road routing',detail:'OSRM public routing engine',description:'Calculates road distance and estimated journey duration for comparison results.',icon:Route},
];
const partners=['Uber','Ola','Rapido','Yatri Sathi','Namma Yatri','inDrive'];
async function probe(url:string):Promise<number>{
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);const start=performance.now();
 try{const response=await fetch(url,{signal:controller.signal,cache:'no-store'});if(!response.ok)throw new Error('Service returned '+response.status);return Math.round(performance.now()-start)}
 finally{clearTimeout(timer)}
}
export default function Uptime(){
 const [checks,setChecks]=useState<Record<string,Probe>>({places:{state:'checking',latency:null,checkedAt:null},routing:{state:'checking',latency:null,checkedAt:null}});
 const [checking,setChecking]=useState(false);
 const runChecks=useCallback(async()=>{
   setChecking(true);
   const now=new Date().toISOString();
   setChecks({places:{state:'checking',latency:null,checkedAt:now},routing:{state:'checking',latency:null,checkedAt:now}});
   const tasks=[
     ['places','https://nominatim.openstreetmap.org/search?format=jsonv2&q=Kolkata&limit=1'],
     ['routing','https://router.project-osrm.org/route/v1/driving/88.3639,22.5726;88.3517,22.5654?overview=false'],
   ] as const;
   await Promise.all(tasks.map(async([id,url])=>{
     try{const latency=await probe(url);setChecks(old=>({...old,[id]:{state:'online',latency,checkedAt:new Date().toISOString()}}))}
     catch{setChecks(old=>({...old,[id]:{state:'offline',latency:null,checkedAt:new Date().toISOString()}}))}
   }));
   setChecking(false);
 },[]);
 useEffect(()=>{void runChecks()},[runChecks]);
 const states=Object.values(checks);
 const online=states.filter(x=>x.state==='online').length;
 const allDone=states.every(x=>x.state!=='checking');
 const lastChecked=states.map(x=>x.checkedAt).filter(Boolean).sort().at(-1);
 return <main className="cab-status-v2">
   <header className="cab-status-nav"><a href="/" className="cab-status-brand"><span><Activity size={21}/></span>CAB <i>/</i> <small>AGGREGATOR PRO</small></a><nav><a href="/">Home</a><a href="/compare">Compare rides</a><a href="/#partners">Mobility partners</a></nav><a className="cab-status-back" href="/"><ArrowLeft size={16}/> Back to website</a></header>
   <section className="cab-status-hero"><span className="cab-status-kicker"><i/> SERVICE TRANSPARENCY</span><h1>Everything behind<br/><em>the journey.</em></h1><p>A clear view of the services CAB relies on. We check the public place-search and routing endpoints from your browser, and clearly separate them from third-party ride apps.</p>
     <div className="cab-status-summary"><div className="cab-status-summary-icon"><Activity size={29}/></div><div><small>PUBLIC DEPENDENCY CHECK</small><h2>{!allDone?'Checking connected services…':online===2?'All checked services responding':online===0?'Some services need attention':'One service needs attention'}</h2><p>{allDone?'Browser connectivity test · '+online+' of 2 endpoints responding':'A fresh check is running. This is a point-in-time test, not a historical uptime guarantee.'}</p></div><button onClick={()=>void runChecks()} disabled={checking}><RefreshCw size={16} className={checking?'cab-status-spin':''}/> {checking?'Checking':'Check again'}</button></div>
   </section>
   <section className="cab-status-content"><div className="cab-status-section-head"><div><span className="cab-status-kicker">LIVE CONNECTION TESTS</span><h2>Core journey services</h2></div><span className="cab-status-last">{lastChecked?'Last checked '+new Date(lastChecked).toLocaleTimeString():'Waiting for first check'}</span></div>
     <div className="cab-status-service-list">{services.map(service=>{const check=checks[service.id];const Icon=service.icon;return <article className="cab-status-service" key={service.id}><span className="cab-status-service-icon"><Icon size={24}/></span><div className="cab-status-service-copy"><h3>{service.name}</h3><b>{service.detail}</b><p>{service.description}</p></div><div className={'cab-status-state '+(check?.state||'checking')}>{check?.state==='online'?<CheckCircle2 size={18}/>:check?.state==='offline'?<XCircle size={18}/>:<RefreshCw size={17} className="cab-status-spin"/>}<span>{check?.state==='online'?'Responding':check?.state==='offline'?'Unavailable':'Checking'}</span>{check?.latency!==null&&check?.latency!==undefined&&<small>{check.latency} ms</small>}</div></article>})}</div>
     <div className="cab-status-partners"><div className="cab-status-partner-heading"><span className="cab-status-kicker">EXTERNAL RIDE PROVIDERS</span><h2>Booking stays with the provider.</h2><p>CAB does not have authorised live partner APIs connected. These providers manage their own live fares, driver availability, ETAs and booking systems. Their status is therefore not represented as live or online here.</p></div><div className="cab-status-partner-grid">{partners.map(name=><div key={name}><span className="cab-status-provider-dot"/><b>{name}</b><small>Official app / website</small></div>)}</div></div>
     <div className="cab-status-note"><ShieldCheck size={24}/><div><h3>Honest status. No invented uptime.</h3><p>These checks run from your browser when this page opens or when you press Check again. They are not server-side monitoring, do not measure historical uptime, and can be affected by your network or browser restrictions. A responding endpoint does not guarantee every search or route will succeed.</p></div></div>
   </section>
   <footer className="cab-status-footer"><a href="/" className="cab-status-brand"><span><Activity size={20}/></span>CAB <i>/</i> <small>AGGREGATOR PRO</small></a><span>© {new Date().getFullYear()} CAB Aggregator Pro</span><a href="https://arpan.indevs.in/" target="_blank" rel="noreferrer">Developed by Arpan <ArrowUpRight size={14}/></a></footer>
 </main>
}
