'use client';

import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, Check, ChevronDown, CircleHelp, Clock3, Compass, MapPin, Menu, MoveUpRight, ShieldCheck, Sparkles, Waypoints, X } from 'lucide-react';

type Provider = { name: string; category: string; domain: string; href: string; logo: string };
const providers: Provider[] = [
  { name: 'Uber', category: 'Ride-hailing', domain: 'uber.com', href: 'https://m.uber.com/ul/', logo: 'uber' },
  { name: 'Ola', category: 'Ride-hailing', domain: 'olacabs.com', href: 'https://book.olacabs.com/', logo: 'ola' },
  { name: 'Rapido', category: 'Bike · Auto · Cab', domain: 'rapido.bike', href: 'https://rapido.bike/', logo: 'rapido' },
  { name: 'Yatri Sathi', category: 'West Bengal mobility', domain: 'yatrisaathi.in', href: 'https://yatrisaathi.in/', logo: 'yatri-sathi' },
  { name: 'Namma Yatri', category: 'Open mobility', domain: 'nammayatri.in', href: 'https://nammayatri.in/', logo: 'namma-yatri' },
  { name: 'inDrive', category: 'Flexible fares', domain: 'indrive.com', href: 'https://indrive.com/', logo: 'indrive' },
];
const faqs = [
  ['Does CAB show live fares from every app?', 'Not yet. CAB currently provides indicative route-based estimates. Live provider fares, availability and pickup ETAs require approved partner APIs or commercial integrations. We label estimates clearly rather than presenting invented live prices.'],
  ['Which mobility services are included?', 'CAB is designed around services including Uber, Ola, Rapido, Yatri Sathi, Namma Yatri and inDrive. Availability depends on the provider and the city you are travelling in.'],
  ['Does CAB book a ride for me?', 'CAB helps you understand your route and compare options. When you choose a provider, you continue to its official app or website to confirm live details and complete your booking.'],
  ['How does route comparison work?', 'Enter your pickup and destination on the Compare page. Select a matching place suggestion, then CAB calculates a road route and displays the distance, estimated duration and indicative ride options.'],
  ['Is my location stored?', 'Location permission is requested only when you choose to use your current location. CAB does not need an account to compare a journey.'],
  ['How accurate are the estimates?', 'Road distance and duration use public routing data and may differ from live traffic. Indicative fares are not provider quotes; always confirm the final fare and availability in the selected ride app.'],
];

function BrandLogo({ provider, compact=false }: { provider: Provider; compact?: boolean }) {
  const sources = provider.name === 'Uber' || provider.name === 'inDrive'
    ? ['https://cdn.simpleicons.org/' + provider.logo, 'https://www.google.com/s2/favicons?domain=' + provider.domain + '&sz=128', 'https://icons.duckduckgo.com/ip3/' + provider.domain + '.ico']
    : ['https://www.google.com/s2/favicons?domain=' + provider.domain + '&sz=128', 'https://icons.duckduckgo.com/ip3/' + provider.domain + '.ico'];
  const [sourceIndex, setSourceIndex] = useState(0);
  return <span className={'provider-brand' + (compact ? ' provider-brand-compact' : '')}>
    <span className="provider-mark"><img src={sources[sourceIndex]} alt={provider.name + ' logo'} loading="lazy" onError={() => setSourceIndex(index => Math.min(index + 1, sources.length - 1))} /></span>
    <span className="provider-word">{provider.name}</span>
  </span>;
}
function Wordmark() {
  return <a href="/" className="wordmark" aria-label="CAB Aggregator Pro home"><span className="wordmark-symbol"><AudioLines size={19}/></span><span className="wordmark-cab">CAB</span><span className="wordmark-divider">/</span><span className="wordmark-pro">AGGREGATOR PRO</span></a>;
}
function GlassSurface({ children, className='', onHover }: { children: ReactNode; className?: string; onHover?:()=>void }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const r=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--px', (e.clientX-r.left)+'px');
    e.currentTarget.style.setProperty('--py', (e.clientY-r.top)+'px');
  }
  return <div ref={ref} className={'glass-surface ' + className} onPointerMove={move} onPointerEnter={onHover}>{children}</div>;
}
function CountUp({ value, label, suffix='' }: { value:number; label:string; suffix?:string }) {
  const ref=useRef<HTMLDivElement>(null);
  const visible=useInView(ref,{once:true,margin:'-70px'});
  const motionValue=useMotionValue(0);
  const spring=useSpring(motionValue,{stiffness:260,damping:28,mass:.9});
  const rounded=useTransform(spring,v=>Math.round(v));
  const [shown,setShown]=useState(0);
  useEffect(()=>{const unsub=rounded.on('change',setShown);return()=>unsub()},[rounded]);
  useEffect(()=>{if(visible)motionValue.set(value)},[visible,motionValue,value]);
  return <div ref={ref} className="stat-cell"><strong><span>{String(shown).padStart(value===1?2:1,'0')}</span>{suffix}</strong><span className="stat-label">{label}</span></div>;
}
function SoundToggle() {
  const [enabled,setEnabled]=useState(false);
  function tick() {
    try { const Ctx=window.AudioContext || (window as any).webkitAudioContext; if(!Ctx)return; const ctx=new Ctx(); const osc=ctx.createOscillator(); const gain=ctx.createGain(); const filter=ctx.createBiquadFilter(); osc.type='sine'; osc.frequency.setValueAtTime(680,ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(340,ctx.currentTime+.07); filter.type='lowpass'; filter.frequency.value=1400; gain.gain.setValueAtTime(.0001,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.018,ctx.currentTime+.008); gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.095); osc.connect(filter);filter.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.1);osc.onended=()=>ctx.close(); } catch {}
  }
  return <button className="sound-toggle" aria-pressed={enabled} aria-label={enabled?'Mute interface sounds':'Enable interface sounds'} onClick={()=>{const next=!enabled;setEnabled(next);if(next)tick()}}><span className={'sound-indicator'+(enabled?' sound-enabled':'')}/><span>{enabled?'SOUND ON':'SOUND OFF'}</span></button>;
}
function JourneyMockup() {
  const x=useMotionValue(0), y=useMotionValue(0);
  const sx=useSpring(x,{stiffness:260,damping:28,mass:.9}), sy=useSpring(y,{stiffness:260,damping:28,mass:.9});
  const rotateY=useTransform(sx,[-.5,.5],[-8,8]), rotateX=useTransform(sy,[-.5,.5],[6,-6]);
  function pointer(e:React.PointerEvent<HTMLDivElement>){const r=e.currentTarget.getBoundingClientRect();x.set((e.clientX-r.left)/r.width-.5);y.set((e.clientY-r.top)/r.height-.5)}
  function leave(){x.set(0);y.set(0)}
  return <div className="mockup-stage" onPointerMove={pointer} onPointerLeave={leave}>
    <motion.div className="journey-mockup" style={{rotateX,rotateY,transformPerspective:1100}}>
      <div className="mockup-backplate"/>
      <div className="mockup-topline"><span className="mockup-live"><i/> JOURNEY PREVIEW</span><span className="mockup-menu">•••</span></div>
      <div className="mockup-title-row"><div><span className="micro-label">A ROUTE WORTH TAKING</span><h3>Somewhere<br/><em>worth going.</em></h3></div><span className="destination-icon"><MapPin size={22}/></span></div>
      <div className="route-visual"><span className="route-origin"/><span className="route-track"/><span className="route-destination"/></div>
      <div className="journey-metrics"><div><span>ROAD DISTANCE</span><strong>12.4 <small>km</small></strong></div><div><span>EST. DURATION</span><strong>28 <small>min</small></strong></div><div className="metric-badge"><Activity size={15}/> ROUTE READY</div></div>
      <div className="mockup-divider"/>
      <div className="ride-preview-heading"><span>RIDE OPTIONS</span><span>PREVIEW</span></div>
      <div className="ride-preview-list">
        {[['Uber','Uber Go','Compare'],['Rapido','Rapido Bike','Compare'],['Ola','Ola Mini','Compare']].map(([name,type,action],i)=><motion.div className="ride-preview-row" key={name} initial={{opacity:0,x:18}} animate={{opacity:1,x:0}} transition={{delay:.55+i*.12,type:'spring',stiffness:260,damping:28,mass:.9}} whileHover={{x:5,backgroundColor:'rgba(210,248,85,.07)'}}><BrandLogo provider={providers.find(p=>p.name===name)!} compact/><span className="ride-type">{type}</span><span className="ride-action">{action}<ArrowUpRight size={13}/></span></motion.div>)}
      </div>
      <div className="mockup-footnote"><ShieldCheck size={14}/> A clear preview. Final fares are confirmed by providers.</div>
    </motion.div>
    <motion.div className="float-note float-note-top" animate={{y:[0,-8,0]}} transition={{duration:5,repeat:Infinity,ease:'easeInOut'}}><span className="float-note-icon"><Compass size={16}/></span><span><b>One journey view</b><small>Less app switching</small></span></motion.div>
    <motion.div className="float-note float-note-bottom" animate={{y:[0,7,0]}} transition={{duration:6,repeat:Infinity,ease:'easeInOut'}}><span className="float-note-pulse"/><span><b>Built for Kolkata</b><small>Local mobility, one place</small></span></motion.div>
  </div>;
}
function PartnerMarquee({ reverse=false }: { reverse?:boolean }) {
  const items=reverse?[...providers].reverse():providers;
  return <div className={'partner-marquee'+(reverse?' partner-marquee-reverse':'')}><div className="partner-track">{[...items,...items,...items].map((p,i)=><div className="partner-pill" key={p.name+'-'+i}><BrandLogo provider={p}/><span className="partner-category">{p.category}</span></div>)}</div></div>;
}
export default function Home() {
  const [faq,setFaq]=useState<number|null>(0);
  const [menu,setMenu]=useState(false);
  const [scrolled,setScrolled]=useState(false);
  const [activeFeature,setActiveFeature]=useState(0);
  useEffect(()=>{const onScroll=()=>setScrolled(window.scrollY>24);onScroll();window.addEventListener('scroll',onScroll,{passive:true});return()=>window.removeEventListener('scroll',onScroll)},[]);
  const features=[
    {no:'01',tag:'SEARCH',title:'Start with the places.',body:'Search pickup and destination with helpful place suggestions, full addresses and distance context. Find the right match before you move.',icon:<MapPin size={21}/>,visual:<div className="feature-search-ui"><div><span className="search-pin search-pin-a"/><span><small>PICKUP</small><b>Park Street, Kolkata</b></span><Check size={16}/></div><div className="feature-connector"/><div><span className="search-pin search-pin-b"/><span><small>DESTINATION</small><b>Howrah Station</b></span><ArrowUpRight size={16}/></div><div className="search-result-note"><Sparkles size={14}/> Matching places with address details</div></div>},
    {no:'02',tag:'COMPARE',title:'See the journey clearly.',body:'Understand road distance and estimated travel time, then review indicative ride options side by side. No confusing app-hopping.',icon:<Waypoints size={21}/>,visual:<div className="feature-compare-ui"><div className="compare-route-line"><span>12.4 km</span><i/><span>28 min</span></div>{[['Uber','Uber Go','₹212'],['Rapido','Bike','₹127'],['Ola','Mini','₹198']].map(([n,t,f])=><div className="compare-mini-row" key={n}><BrandLogo provider={providers.find(p=>p.name===n)!} compact/><span>{t}</span><b>{f}</b></div>)}<small className="estimate-disclaimer">Illustrative estimates · not live quotes</small></div>},
  ];
  function pointerGlow(e:ReactPointerEvent<HTMLElement>){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--px',(e.clientX-r.left)+'px');e.currentTarget.style.setProperty('--py',(e.clientY-r.top)+'px')}
  return <main className="cab-site">
    <div className="ambient ambient-lime"/><div className="ambient ambient-teal"/><div className="ambient ambient-slate"/>
    <header className={'floating-nav'+(scrolled?' nav-scrolled':'')}>
      <Wordmark/>
      <nav className={menu?'main-nav nav-visible':'main-nav'}><a href="#how" onClick={()=>setMenu(false)}>How it works</a><a href="#partners" onClick={()=>setMenu(false)}>Mobility partners</a><a href="#faq" onClick={()=>setMenu(false)}>FAQs</a><a href="/uptime" onClick={()=>setMenu(false)}>System status</a></nav>
      <div className="nav-actions"><SoundToggle/><a className="nav-try" href="/compare">Try Aggregator Pro <ArrowUpRight size={16}/></a><button className="menu-toggle" aria-label={menu?'Close navigation':'Open navigation'} onClick={()=>setMenu(!menu)}>{menu?<X size={20}/>:<Menu size={20}/>}</button></div>
    </header>
    <section className="hero-section">
      <div className="hero-copy">
        <motion.div className="hero-eyebrow" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.1,type:'spring',stiffness:260,damping:28,mass:.9}}><span className="eyebrow-dot"/> THE SMARTER WAY TO MOVE <Sparkles size={14}/></motion.div>
        <h1><span className="headline-line"><motion.span initial={{y:'115%',filter:'blur(10px)'}} animate={{y:0,filter:'blur(0px)'}} transition={{delay:.18,type:'spring',stiffness:260,damping:28,mass:.9}}>One city.</motion.span></span><span className="headline-line headline-accent"><motion.span initial={{y:'115%',filter:'blur(10px)'}} animate={{y:0,filter:'blur(0px)'}} transition={{delay:.3,type:'spring',stiffness:260,damping:28,mass:.9}}>Every way to move.</motion.span></span></h1>
        <motion.p className="hero-intro" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:.48,duration:.6}}>Your ride options, brought into focus.</motion.p>
        <motion.p className="hero-description" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:.56,duration:.6}}>Compare routes and indicative fares across the mobility apps you already know. Less app-hopping. More clarity before you go.</motion.p>
        <motion.div className="hero-actions" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:.64,duration:.6}}><motion.a href="/compare" className="button-lime" whileHover={{y:-3,scale:1.025}} whileTap={{scale:.98}}>Try Aggregator Pro <ArrowUpRight size={18}/></motion.a><a className="button-quiet" href="#how">Explore how it works <ArrowDownRight size={17}/></a></motion.div>
        <motion.div className="hero-assurances" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.85}}><span><Check size={14}/> Route-aware comparisons</span><span><Check size={14}/> Clearly labelled estimates</span><span><Check size={14}/> No account required</span></motion.div>
      </div>
      <JourneyMockup/>
      <a className="scroll-cue" href="#partners"><span>SCROLL TO EXPLORE</span><span className="scroll-cue-line"/></a>
    </section>
    <section className="partners-section" id="partners">
      <div className="section-overline"><span>YOUR CITY. YOUR CHOICE.</span><i/> BUILT AROUND THE MOBILITY APPS YOU KNOW</div>
      <PartnerMarquee/><PartnerMarquee reverse/>
      <p className="partner-note">Provider names and marks belong to their respective owners. Availability varies by location. CAB Aggregator Pro is an independent comparison experience.</p>
    </section>
    <section className="how-section" id="how">
      <div className="section-heading"><div><span className="section-overline">A BETTER JOURNEY STARTS HERE</span><h2>Less switching.<br/><em>More knowing.</em></h2></div><p>From the first search to the final choice, every useful detail belongs in one calm, considered view.</p></div>
      <div className="feature-deck">
        <div className="feature-tabs">{features.map((f,i)=><button key={f.no} className={activeFeature===i?'feature-tab active':'feature-tab'} onClick={()=>setActiveFeature(i)}><span>{f.no}</span><span>{f.tag}</span><ArrowUpRight size={16}/></button>)}</div>
        <div className="feature-panels">
          {features.map((f,i)=><motion.article key={f.no} className={'feature-card glass-surface'+(activeFeature===i?' feature-card-active':' feature-card-muted')} onPointerMove={pointerGlow} onHoverStart={()=>setActiveFeature(i)} onClick={()=>setActiveFeature(i)} layout transition={{type:'spring',stiffness:260,damping:28,mass:.9}}>
            <div className="feature-card-copy"><div className="feature-icon">{f.icon}</div><span className="feature-index">{f.no} / {f.tag}</span><h3>{f.title}</h3><p>{f.body}</p><span className="feature-learn">Explore the journey <ArrowUpRight size={15}/></span></div>
            <div className="feature-visual">{f.visual}</div>
          </motion.article>)}
        </div>
      </div>
    </section>
    <section className="stats-section">
      <div className="stats-heading"><span className="section-overline">ONE CLEARER PICTURE</span><h2>One view for a<br/><em>moving city.</em></h2><p>Thoughtfully designed to make a fragmented ride-search experience feel simple, useful and transparent.</p></div>
      <div className="stats-glass glass-surface"><CountUp value={6} suffix="+" label="Mobility services in view"/><CountUp value={1} label="Clear journey workspace"/><CountUp value={0} label="Need to install CAB"/></div>
    </section>
    <section className="faq-section" id="faq">
      <div className="faq-intro"><span className="section-overline">GOOD TO KNOW</span><h2>Questions,<br/><em>answered.</em></h2><p>Clear answers about how CAB works today.</p><div className="faq-side-note"><CircleHelp size={17}/> Still curious? Explore the comparison experience.</div></div>
      <div className="faq-stack">{faqs.map(([q,a],i)=><motion.div layout key={q} className={'faq-glass glass-surface'+(faq===i?' faq-expanded':'')} onPointerMove={pointerGlow}><button aria-expanded={faq===i} onClick={()=>setFaq(faq===i?null:i)}><span>{q}</span><motion.span className="faq-chevron" animate={{rotate:faq===i?180:0}} transition={{type:'spring',stiffness:260,damping:28,mass:.9}}><ChevronDown size={19}/></motion.span></button><AnimatePresence initial={false}>{faq===i&&<motion.div className="faq-answer" key="answer" initial={{height:0,opacity:0,filter:'blur(5px)'}} animate={{height:'auto',opacity:1,filter:'blur(0px)'}} exit={{height:0,opacity:0,filter:'blur(5px)'}} transition={{type:'spring',stiffness:260,damping:28,mass:.9}}><p>{a}</p></motion.div>}</AnimatePresence></motion.div>)}</div>
    </section>
    <section className="closing-section">
      <GlassSurface className="closing-glass" onHover={()=>{}}>
        <div className="closing-icon"><AudioLines size={23}/></div><div className="closing-copy"><span className="section-overline"><i className="status-beacon"/> THE CAB PLATFORM</span><h2>Thoughtful by design.<br/><em>Transparent by default.</em></h2><p>Check platform information and service availability on our status page.</p></div><a href="/uptime" className="closing-link"><span>View system status</span><span className="closing-arrow"><ArrowUpRight size={20}/></span></a>
      </GlassSurface>
    </section>
    <footer className="cab-footer">
      <div className="footer-upper"><div className="footer-brand"><Wordmark/><p>A clearer way to compare your next ride.</p><span>Concept & product by <b>Arpan.</b></span></div><div className="footer-links"><div><b>EXPLORE</b><a href="#how">How it works</a><a href="#partners">Mobility partners</a><a href="/compare">Compare a journey</a></div><div><b>INFORMATION</b><a href="#faq">FAQs</a><a href="/uptime">System status</a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Map data attribution</a></div></div></div>
      <div className="footer-lower"><span>© {new Date().getFullYear()} CAB Aggregator Pro. All rights reserved.</span><span>Independent mobility comparison concept · Not affiliated with listed providers.</span><a href="https://arpan.indevs.in/" target="_blank" rel="noreferrer">Developed by Arpan <ArrowUpRight size={14}/></a></div>
    </footer>
  </main>;
}
