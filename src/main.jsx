import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, ArrowUpRight, Leaf, Menu, X, LogIn, LogOut, Sprout, Recycle,
  Sun, Droplets, HeartHandshake, TreePine, CalendarDays, MapPin, Users,
  Search, Moon, SunMedium, CheckCircle2, Mail, Instagram, Facebook,
  Award, ClipboardList, LayoutDashboard, Globe2, ShieldCheck, HandHeart
} from 'lucide-react';
import { supabase, supabaseConfigStatus } from './lib/supabase';
import { AdminAdvanced } from './admin-advanced';
import { ImpactDashboard } from './impact-dashboard';
import { PublicForum } from './public-forum';
import { NewsPage } from './news-page';
import { EcoTools } from './eco-tools';
import { CommunityIntelligence } from './community-intelligence';
import { OrganizerStudio } from './organizer-studio';
import { AdvancedHub } from './advanced';
import { GOOGLE_FORM_EMBED_URL, GOOGLE_FORM_PUBLIC_URL, CONTACT_EMAIL, SOCIAL_LINKS } from './config';
import './style.css';

const initiatives = [
  { slug:'waste', title:'Waste Management', icon:Recycle, description:'Prevent waste at its source, improve segregation and support cleaner neighbourhoods.', benefits:['Cleaner public spaces','Responsible waste sorting','Less landfill pressure'], color:'mint' },
  { slug:'recycling', title:'Recycling & Reuse', icon:Recycle, description:'Give useful materials a second life through repair, reuse and responsible recycling.', benefits:['Circular use of materials','Less resource extraction','Community learning'], color:'sage' },
  { slug:'energy', title:'Renewable Energy', icon:Sun, description:'Build awareness of clean energy and practical ways to use electricity wisely.', benefits:['Energy awareness','Lower avoidable consumption','Cleaner energy choices'], color:'gold' },
  { slug:'water', title:'Water Conservation', icon:Droplets, description:'Protect local water resources with mindful use, rainwater awareness and conservation.', benefits:['Water-saving habits','Local stewardship','Resilient communities'], color:'blue' },
  { slug:'food', title:'Food Waste Reduction', icon:HeartHandshake, description:'Encourage thoughtful food planning and safe surplus-food coordination.', benefits:['Less avoidable food waste','Community support','Responsible consumption'], color:'peach' },
  { slug:'green', title:'Environmental Sustainability', icon:Sprout, description:'Take part in tree care, biodiversity awareness and neighbourhood improvement.', benefits:['Greener shared spaces','Environmental education','Collective action'], color:'forest' }
];

const sloganBank = [
  'The Earth is our shared home. Let’s care for it together.',
  'Small daily choices can grow into lasting change.',
  'A cleaner community begins with one person taking action.',
  'Protect what sustains us: water, soil, air and life.',
  'Reuse more. Waste less. Leave a lighter footprint.',
  'A greener tomorrow is built by what we do today.',
  'Make room for nature in every neighbourhood.'
];

const samplePrograms = [
  { id:'sample-1', title:'Neighbourhood Cleanliness Drive', category:'Waste Management', description:'A community-led clean-up and waste segregation awareness activity.', venue:'Community venue — details to be confirmed', event_date:null, status:'example' },
  { id:'sample-2', title:'Recycling Awareness Workshop', category:'Recycling & Reuse', description:'Learn practical ways to sort, reuse and recycle common household materials.', venue:'School or community hall — to be confirmed', event_date:null, status:'example' },
  { id:'sample-3', title:'Water Conservation Awareness', category:'Water Conservation', description:'Share simple water-saving practices and conservation ideas with neighbours.', venue:'Local community — details to be confirmed', event_date:null, status:'example' }
];


const ecoFeatureSlides = [
  { eyebrow:'MAKE A LOCAL DIFFERENCE', title:'Small actions. Real community impact.', body:'Find a cleanliness drive, join a tree-care activity or help your neighbourhood use resources more wisely.', icon:TreePine, action:'Explore programs', route:'programs', tone:'forest' },
  { eyebrow:'YOUR GREEN JOURNEY', title:'Every contribution deserves to be seen.', body:'Track your participation, follow verified progress and celebrate the positive steps you take with others.', icon:Sprout, action:'View your impact', route:'impact', tone:'mint' },
  { eyebrow:'PEOPLE POWER CHANGE', title:'There is a place for everyone here.', body:'Students, families, volunteers, schools and community groups can turn good intentions into shared action.', icon:HeartHandshake, action:'Join the community', route:'join', tone:'sun' }
];
function EcoFeatureCarousel({ onNavigate }) {
  const [active,setActive] = useState(0);
  useEffect(()=>{const timer=window.setInterval(()=>setActive(current=>(current+1)%ecoFeatureSlides.length),6500);return()=>window.clearInterval(timer);},[]);
  const slide=ecoFeatureSlides[active]; const SlideIcon=slide.icon;
  const move=(direction)=>setActive(current=>(current+direction+ecoFeatureSlides.length)%ecoFeatureSlides.length);
  return <section className="eco-carousel" aria-label="Discover EcoHub features">
    <div className="eco-carousel-copy" key={active}>
      <span className="eyebrow"><span/>{slide.eyebrow}</span><h2>{slide.title}</h2><p>{slide.body}</p>
      <button className="btn btn-primary" onClick={()=>onNavigate(slide.route)}>{slide.action}<ArrowUpRight size={16}/></button>
    </div>
    <div className={'eco-carousel-art tone-'+slide.tone} key={'art-'+active}>
      <div className="eco-carousel-glow"/><div className="eco-carousel-orbit orbit-a"/><div className="eco-carousel-orbit orbit-b"/>
      <div className="eco-carousel-icon"><SlideIcon size={74} strokeWidth={1.15}/></div>
      <div className="eco-float-card float-top"><span>🌱</span><div><strong>One step at a time</strong><small>Build greener habits</small></div></div>
      <div className="eco-float-card float-bottom"><span>💚</span><div><strong>Better together</strong><small>Community-powered change</small></div></div>
    </div>
    <div className="eco-carousel-controls">
      <div className="eco-carousel-dots" role="group" aria-label="Choose feature slide">{ecoFeatureSlides.map((item,index)=><button key={item.title} className={active===index?'active':''} onClick={()=>setActive(index)} aria-label={'Show slide '+(index+1)} aria-pressed={active===index}/>)}</div>
      <span className="eco-carousel-count">0{active+1} <i>/</i> 0{ecoFeatureSlides.length}</span>
      <div className="eco-carousel-arrows"><button onClick={()=>move(-1)} aria-label="Previous slide">←</button><button onClick={()=>move(1)} aria-label="Next slide">→</button></div>
    </div>
  </section>;
}

function ContactPage({ contact, setContact, submitContact, submitting }) {
  const update = (field) => (event) => setContact(current => ({ ...current, [field]: event.target.value }));
  return <section className="page-shell">
    <div className="page-hero">
      <div className="eyebrow">LET’S CONNECT</div>
      <h1>Have an idea?<br/><em>We’d love to hear.</em></h1>
      <p>Share a question, suggestion or partnership idea with the EcoHub team.</p>
    </div>
    <div className="page-content">
      <div className="contact-layout">
        <div className="contact-details">
          {CONTACT_EMAIL&&<div className="contact-item"><Mail/><div><strong>Email</strong><a href={'mailto:'+CONTACT_EMAIL}>{CONTACT_EMAIL}</a></div></div>}
          <div className="contact-item"><MapPin/><div><strong>Location</strong><span>Community-based · Location details to be added</span></div></div>
          <div className="contact-item"><Users/><div><strong>Community partnerships</strong><span>Schools, NGOs, local groups and volunteers are welcome.</span></div></div>
          <div className="map-placeholder"><MapPin size={30}/><strong>Community map</strong><span>Add an organization location or map embed when available.</span></div>
        </div>
        <form className="form-card contact-form" onSubmit={submitContact}>
          <h3>Send us a message</h3>
          <input required maxLength="100" placeholder="Your name" value={contact.name} onChange={update('name')}/>
          <input required type="email" maxLength="254" placeholder="Email address" value={contact.email} onChange={update('email')}/>
          <input required maxLength="160" placeholder="Subject" value={contact.subject} onChange={update('subject')}/>
          <textarea required minLength="5" maxLength="5000" rows="5" placeholder="Your message or suggestion" value={contact.message} onChange={update('message')}/>
          <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting?'Sending…':'Send message'} <ArrowUpRight size={16}/></button>
        </form>
      </div>
    </div>
  </section>;
}

function PageHero({eyebrow,title,intro,children}) {
  return <section className="page-shell"><div className="page-hero"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{intro}</p></div><div className="page-content">{children}</div></section>;
}
function Stat({icon:Icon,label,value}) {
  return <div className="stat-card"><Icon/><strong>{value}</strong><span>{label}</span></div>;
}

function App() {
  const [route,setRoute] = useState(window.location.hash.replace(/^#\/?/,'') || 'home');
  const [user,setUser] = useState(null);
  const [profile,setProfile] = useState(null);
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState('login');
  const [menuOpen,setMenuOpen] = useState(false);
  const [presentationMode,setPresentationMode] = useState(false);
  const presentationExitRef = useRef(null);
  const [dark,setDark] = useState(false);
  const [installPrompt,setInstallPrompt] = useState(null);
  const [notice,setNotice] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [fullName,setFullName] = useState('');
  const [programs,setPrograms] = useState([]);
  const [events,setEvents] = useState([]);
  const [registrations,setRegistrations] = useState([]);
  const [applications,setApplications] = useState([]);
  const [reports,setReports] = useState([]);
  const [adminApplications,setAdminApplications] = useState([]);
  const [adminReports,setAdminReports] = useState([]);
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const [busy,setBusy] = useState(false);
  const [impact,setImpact] = useState(null);
  const [dailySlogan,setDailySlogan] = useState(null);
  const [volunteer,setVolunteer] = useState({full_name:'',email:'',contact_number:'',city:'',interests:[],skills:'',preferred_programs:'',availability:'',cleanliness_drives:false});
  const [contact,setContact] = useState({name:'',email:'',subject:'',message:''});
  const [contactSubmitting,setContactSubmitting] = useState(false);

  const go = (next) => { window.location.hash = '#/'+next; setRoute(next); setMenuOpen(false); window.scrollTo({top:0,behavior:'smooth'}); };
  useEffect(()=>{ const onHash=()=>setRoute(window.location.hash.replace(/^#\/?/,'') || 'home'); window.addEventListener('hashchange',onHash); return()=>window.removeEventListener('hashchange',onHash); },[]);
  useEffect(()=>{const closeOnEscape=(event)=>{if(event.key==='Escape'){setMenuOpen(false);setAuthOpen(false);setPresentationMode(false);}};window.addEventListener('keydown',closeOnEscape);return()=>window.removeEventListener('keydown',closeOnEscape);},[]);
  useEffect(()=>{const onFullscreenChange=()=>{if(!document.fullscreenElement)setPresentationMode(false);};document.addEventListener('fullscreenchange',onFullscreenChange);return()=>document.removeEventListener('fullscreenchange',onFullscreenChange);},[]);
  useEffect(()=>{
    if(!presentationMode)return;
    const previousOverflow=document.body.style.overflow;
    const previousActiveElement=document.activeElement;
    document.body.style.overflow='hidden';
    presentationExitRef.current?.focus({preventScroll:true});
    return()=>{
      document.body.style.overflow=previousOverflow;
      if(previousActiveElement instanceof HTMLElement)previousActiveElement.focus({preventScroll:true});
    };
  },[presentationMode]);
  async function openPresentationMode(){
    setMenuOpen(false);setAuthOpen(false);setPresentationMode(true);
    try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.();}catch(error){/* The presentation overlay remains available if fullscreen permission is unavailable. */}
  }
  async function closePresentationMode(){
    setPresentationMode(false);
    try{if(document.fullscreenElement)await document.exitFullscreen?.();}catch(error){/* Keep the close control functional if fullscreen exit is unavailable. */}
  }
  useEffect(()=>{
    if(!supabase) {
      setNotice('Supabase is not connected: '+supabaseConfigStatus.error);
      return;
    }
    let active=true;
    supabase.auth.getSession()
      .then(({data,error})=>{
        if(!active)return;
        if(error)setNotice('Supabase session check failed: '+error.message);
        setUser(data?.session?.user ?? null);
      })
      .catch(error=>{if(active)setNotice('Could not connect to Supabase: '+(error?.message||'Check the project URL and publishable key.'));});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setUser(session?.user ?? null));
    return()=>{active=false;subscription.unsubscribe();};
  },[]);
  useEffect(()=>{ if(user) loadAccount(); else {setProfile(null);setRegistrations([]);setApplications([]);setReports([]);} },[user]);
  useEffect(()=>{ loadPrograms(); loadImpact(); loadDailySlogan(); },[]);
  useEffect(()=>{ if(notice){const t=setTimeout(()=>setNotice(''),5000);return()=>clearTimeout(t);} },[notice]);
  useEffect(()=>{
    if(!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const register=()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js',{scope:import.meta.env.BASE_URL}).catch(()=>{});
    if(document.readyState==='complete') register();
    else window.addEventListener('load',register,{once:true});
    return()=>window.removeEventListener('load',register);
  },[]);
  useEffect(()=>{
    const capture=(event)=>{event.preventDefault();setInstallPrompt(event);};
    window.addEventListener('beforeinstallprompt',capture);
    return()=>window.removeEventListener('beforeinstallprompt',capture);
  },[]);
  async function installEcoHub(){if(!installPrompt)return;await installPrompt.prompt();setInstallPrompt(null);}

  async function loadDailySlogan(){
    if(!supabase)return;
    const now=new Date();const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
    const {data,error}=await supabase.from('eco_daily_slogans').select('slogan').eq('active_date',today).eq('published',true).maybeSingle();
    if(!error)setDailySlogan(data?.slogan||null);
  }
  async function loadImpact(){
    if(!supabase)return; const {data,error}=await supabase.rpc('get_public_impact'); if(!error)setImpact(data);
  }
  async function loadPrograms(){
    if(!supabase){setPrograms([]);setEvents([]);return;}
    const [p,e]=await Promise.all([
      supabase.from('programs').select('*').eq('published',true).order('created_at',{ascending:false}),
      supabase.from('events').select('*, programs(title,category)').eq('published',true).gte('event_date',new Date().toISOString()).order('event_date')
    ]);
    if(!p.error)setPrograms(p.data||[]);
    if(!e.error)setEvents(e.data||[]);
  }
  async function loadAccount(){
    if(!supabase||!user)return;
    const [pr,regs,apps,reps]=await Promise.all([
      supabase.from('profiles').select('*').eq('id',user.id).maybeSingle(),
      supabase.from('event_registrations').select('*, events(title,event_date,venue)').eq('user_id',user.id).order('created_at',{ascending:false}),
      supabase.from('volunteer_applications').select('*').eq('user_id',user.id).order('created_at',{ascending:false}),
      supabase.from('environmental_reports').select('*').eq('user_id',user.id).order('created_at',{ascending:false})
    ]);
    const failed=[pr,regs,apps,reps].find(result=>result.error);
    const profilesTableMissing=Boolean(pr.error)&&(
      pr.error.code==='PGRST205' ||
      /public\\.profiles.*schema cache|relation .*profiles.*does not exist/i.test(pr.error.message||'')
    );
    if(profilesTableMissing){
      setNotice('Your Supabase database is missing public.profiles. Run supabase/migrations/20261211_profiles_bootstrap.sql in the Supabase SQL Editor, then refresh this page.');
    }else if(failed){
      setNotice('Could not refresh your account data: '+failed.error.message);
    }
    if(!pr.error)setProfile(pr.data);
    else if(profilesTableMissing)setProfile({full_name:user.user_metadata?.full_name||'',role:'member'});
    if(!regs.error)setRegistrations(regs.data||[]);
    if(!apps.error)setApplications(apps.data||[]);
    if(!reps.error)setReports(reps.data||[]);
  }

  async function loadAdminData(){
    if(!supabase||!user||!isAdmin)return;
    const [apps,reps]=await Promise.all([
      supabase.from('volunteer_applications').select('id,full_name,email,city,status,created_at').order('created_at',{ascending:false}),
      supabase.from('environmental_reports').select('id,title,category,area,status,created_at').order('created_at',{ascending:false})
    ]);
    const failed=[apps,reps].find(result=>result.error);
    if(failed)setNotice('Could not load organizer data: '+failed.error.message);
    if(!apps.error)setAdminApplications(apps.data||[]);
    if(!reps.error)setAdminReports(reps.data||[]);
  }
  async function authenticate(e){
    e.preventDefault(); if(!supabase){setNotice('Supabase is not configured yet. Add the project URL and publishable key to your environment.');return;}
    setBusy(true);
    const result=authMode==='login'
      ? await supabase.auth.signInWithPassword({email,password})
      : await supabase.auth.signUp({email,password,options:{data:{full_name:fullName}}});
    setBusy(false);
    if(result.error)setNotice(result.error.message);
    else {setNotice(authMode==='login'?'Welcome back to EcoHub.':'Account created. Check your inbox if email confirmation is enabled.');if(authMode==='login')setAuthOpen(false);}
  }
  async function signOut(){if(supabase)await supabase.auth.signOut();setNotice('You have signed out.');go('home');}
  async function submitVolunteer(e){
    e.preventDefault();
    if(!user){setNotice('Please sign in before submitting your volunteer registration.');setAuthOpen(true);return;}
    setBusy(true);
    const {error}=await supabase.from('volunteer_applications').insert({
      user_id:user.id,full_name:volunteer.full_name,email:volunteer.email,contact_number:volunteer.contact_number,
      city:volunteer.city,interests:volunteer.interests,skills:volunteer.skills,preferred_programs:volunteer.preferred_programs,
      availability:volunteer.availability,cleanliness_drives:volunteer.cleanliness_drives
    });
    setBusy(false);
    if(error)setNotice(error.message);else{setNotice('Your volunteer registration has been received. Thank you!');setVolunteer({full_name:'',email:'',contact_number:'',city:'',interests:[],skills:'',preferred_programs:'',availability:'',cleanliness_drives:false});loadAccount();}
  }
  async function registerEvent(eventId){
    if(!user){setNotice('Sign in to register for this community event.');setAuthOpen(true);return;}
    const {error}=await supabase.from('event_registrations').insert({event_id:eventId,user_id:user.id});
    setNotice(error?(error.code==='23505'?'You are already registered for this event.':error.message):'You are registered. See you there!');
    if(!error)loadAccount();
  }
  async function createProgram(e){
    e.preventDefault(); const form=e.currentTarget; if(!isAdmin){setNotice('Organizer access required.');return;} const fd=new FormData(e.currentTarget); const {error}=await supabase.from('programs').insert({title:fd.get('title'),category:fd.get('category'),description:fd.get('description'),published:fd.get('published')==='on',created_by:user.id}); setNotice(error?error.message:'Program saved.'); if(!error){form.reset();loadPrograms();}
  }
  async function createEvent(e){
    e.preventDefault(); const form=e.currentTarget; if(!isAdmin){setNotice('Organizer access required.');return;} const fd=new FormData(e.currentTarget); const {error}=await supabase.from('events').insert({title:fd.get('title'),description:fd.get('description'),venue:fd.get('venue'),event_date:new Date(fd.get('event_date')).toISOString(),published:fd.get('published')==='on',created_by:user.id}); setNotice(error?error.message:'Event saved.'); if(!error){form.reset();loadPrograms();}
  }
  async function updateApplicationStatus(id,status){
    if(!supabase||!isAdmin)return;
    const {error}=await supabase.from('volunteer_applications').update({status}).eq('id',id);
    setNotice(error?'Could not update application: '+error.message:'Volunteer application updated.');
    if(!error){await loadAdminData();await loadAccount();}
  }
  async function updateReportStatus(id,status){
    if(!supabase||!isAdmin)return;
    const {error}=await supabase.from('environmental_reports').update({status}).eq('id',id);
    setNotice(error?'Could not update report: '+error.message:'Environmental report updated.');
    if(!error){await loadAdminData();await loadAccount();}
  }
  async function submitContact(e){
    e.preventDefault();
    if(!supabase){setNotice('Contact form is unavailable: '+supabaseConfigStatus.error);return;}
    const payload={name:contact.name.trim(),email:contact.email.trim(),subject:contact.subject.trim(),message:contact.message.trim()};
    if(payload.name.length<2||payload.name.length>100||payload.subject.length<2||payload.subject.length>160||payload.message.length<5||payload.message.length>5000){setNotice('Please check the form: name, subject and message must meet the displayed length limits.');return;}
    setContactSubmitting(true);
    try {
      const {error}=await supabase.from('contact_messages').insert(payload);
      if(error)throw error;
      setNotice('Thanks for contacting EcoHub. Your message has been received.');
      setContact({name:'',email:'',subject:'',message:''});
    } catch(error) {
      setNotice('Your message could not be sent: '+(error?.message||'Check your connection and try again.'));
    } finally {
      setContactSubmitting(false);
    }
  }
  async function submitReport(e){
    e.preventDefault();
    if(!user){setNotice('Sign in to submit an environmental report.');setAuthOpen(true);return;}
    if(!supabase){setNotice('The reporting service is not configured yet.');return;}
    const form=e.currentTarget;const fd=new FormData(form);setBusy(true);
    const {error}=await supabase.from('environmental_reports').insert({
      user_id:user.id,category:fd.get('category'),title:fd.get('title'),
      description:fd.get('description'),area:fd.get('area')
    });
    setBusy(false);
    setNotice(error?'Report could not be submitted: '+error.message:'Your environmental report has been submitted.');
    if(!error){form.reset();await loadAccount();}
  }

  const filteredPrograms=useMemo(()=>{
    const source=programs.length?programs:samplePrograms;
    return source.filter(p=>(category==='All'||p.category===category)&&((p.title+' '+p.description+' '+p.category).toLowerCase().includes(query.toLowerCase())));
  },[programs,category,query]);
  const slogan=dailySlogan||sloganBank[Math.floor(new Date().setHours(0,0,0,0)/86400000)%sloganBank.length];
  const isAdmin=profile?.role==='admin'||profile?.role==='organizer';
  useEffect(()=>{if(isAdmin)loadAdminData();else{setAdminApplications([]);setAdminReports([]);}},[isAdmin,user]);

  const link=(label,path)=> <a href={'#/'+path} className={route===path?'active':''} aria-current={route===path?'page':undefined} onClick={e=>{e.preventDefault();go(path);}}>{label}</a>;
  const Header=()=> <header className="nav"><a className="brand" href="#/home" onClick={e=>{e.preventDefault();openPresentationMode();}} aria-label="Open EcoHub full-screen presentation" title="Open presentation mode"><span className="brand-mark"><Leaf size={22}/></span>eco<span>hub</span></a><nav id="primary-navigation" aria-label="Primary navigation" className={menuOpen?'nav-links open':'nav-links'}>{link('Home','home')}{link('Initiatives','initiatives')}{link('Programs & Drives','programs')}{link('Join Community','join')}{link('About','about')}{link('Contact','contact')}{link('Impact','impact')}{link('News','news')}{link('Community Chat','forum')}{link('Eco+ Hub','advanced')}{link('EcoAI Studio','ai')}{link('Community Intelligence','intelligence')}{link('Field Studio','field-studio')}{user&&link('Dashboard','dashboard')}{isAdmin&&link('Admin','admin')}</nav><div className="nav-actions"><button className="icon-button" onClick={()=>setDark(!dark)} aria-label="Toggle colour theme" aria-pressed={dark}>{dark?<SunMedium size={18}/>:<Moon size={18}/>}</button>{installPrompt&&<button className="btn btn-outline install-app-button" onClick={installEcoHub}>Install app</button>}{user?<button className="btn btn-outline" onClick={signOut}><LogOut size={15}/> Sign out</button>:<button className="btn btn-primary" onClick={()=>setAuthOpen(true)}><LogIn size={15}/> Sign in</button>}<button className="menu-toggle" type="button" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?'Close navigation':'Open navigation'} aria-controls="primary-navigation" aria-expanded={menuOpen}>{menuOpen?<X/>:<Menu/>}</button></div></header>;

  const Footer=()=> <footer className="footer"><div><a className="brand footer-brand" href="#/home" onClick={e=>{e.preventDefault();openPresentationMode();}} aria-label="Open EcoHub full-screen presentation" title="Open presentation mode"><span className="brand-mark"><Leaf size={20}/></span>eco<span>hub</span></a><p>Connecting people with practical ways to care for our shared planet.</p><div className="socials">{SOCIAL_LINKS.instagram&&<a href={SOCIAL_LINKS.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram/></a>}{SOCIAL_LINKS.facebook&&<a href={SOCIAL_LINKS.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook/></a>}{CONTACT_EMAIL&&<a href={'mailto:'+CONTACT_EMAIL} aria-label="Email"><Mail/></a>}</div></div><div><strong>Explore</strong>{link('Initiatives','initiatives')}{link('Community programs','programs')}{link('Join as volunteer','join')}</div><div><strong>EcoHub</strong>{link('About us','about')}{link('Contact','contact')}{user&&link('Volunteer dashboard','dashboard')}<a href={import.meta.env.BASE_URL+'offline-learning.html'}>Offline learning guide</a></div><div><strong>Get involved</strong><p>Bring your time, ideas and energy to local environmental action.</p><button className="btn btn-light" onClick={()=>go('join')}>Join the community <ArrowUpRight size={16}/></button></div><small className="copyright">© {new Date().getFullYear()} EcoHub. Built for a more sustainable future.</small></footer>;

  const InitiativeCards=({items=initiatives})=><div className="pillar-grid">{items.map(({icon:Icon,title,description,benefits,slug},i)=><article className="pillar-card" key={title}><div className="pillar-top"><span className="pillar-icon"><Icon size={23}/></span><span className="pillar-number">0{i+1}</span></div><h3>{title}</h3><p>{description}</p><ul className="benefit-list">{benefits?.slice(0,2).map(b=><li key={b}>{b}</li>)}</ul><button className="inline-link" onClick={()=>go('programs')}>Find programs <ArrowUpRight size={15}/></button></article>)}</div>;

  const ProgramCards=({items})=><div className="program-grid">{items.map(p=><article className="program-card" key={p.id}><div className="program-image"><span className="program-tag">{p.category||'Community'}</span><span className="program-image-icon"><Sprout size={46}/></span></div><div className="program-body"><div className="eyebrow">{p.status==='example'?'SAMPLE PROGRAM':'COMMUNITY PROGRAM'}</div><h3>{p.title}</h3><p>{p.description}</p><div className="program-meta"><span><MapPin size={14}/>{p.venue||'Venue to be announced'}</span>{p.event_date&&<span><CalendarDays size={14}/>{new Date(p.event_date).toLocaleDateString()}</span>}</div><button className="btn btn-primary" onClick={()=>go('join')}>Get involved <ArrowRight size={16}/></button></div></article>)}</div>;

  const Home=()=> <><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> A COMMUNITY FOR A GREENER TOMORROW</div><h1>Together, we can<br/><em>build a greener</em><br/>tomorrow.</h1><p className="hero-lead">A better planet starts with people who care. Discover local environmental action, share your skills and make sustainable living part of everyday life.</p><div className="hero-buttons"><button className="btn btn-primary btn-large" onClick={()=>go('join')}>Join our community <ArrowUpRight size={18}/></button><button className="text-link" onClick={()=>go('programs')}>Explore programs <span>↗</span></button></div><div className="hero-note"><span className="avatar-stack"><i>🌱</i><i>🌍</i><i>💚</i></span><span>Change grows when we grow together.</span></div></div><div className="hero-art"><div className="sun-orb"/><div className="art-label label-top">LIVE SUSTAINABLY</div><div className="leaf-illustration"><TreePine size={180} strokeWidth={0.8}/></div><div className="art-card"><span className="art-card-icon"><Sprout size={20}/></span><div><strong>Every action counts</strong><small>Start where you are.</small></div></div><div className="art-label label-bottom">ONE PLANET · ONE COMMUNITY</div></div></section>
    <section className="daily-slogan"><div><span className="eyebrow">TODAY’S ENVIRONMENTAL THOUGHT</span><h2>“{slogan}”</h2><small>Daily inspiration · {new Date().toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</small></div><Leaf size={46}/></section>
    <EcoFeatureCarousel onNavigate={go}/>
    <section className="impact-strip"><div><strong>{impact?.waste_records??'—'}</strong><span>Verified waste actions</span></div><div><strong>{impact?.tree_records??'—'}</strong><span>Tree activity records</span></div><div><strong>{impact?.approved_volunteers??'—'}</strong><span>Approved volunteers</span></div><div><strong>{impact?.verified_actions??'—'}</strong><span>Verified contributions</span></div><p>Live aggregate counts from verified Supabase records. No sample impact numbers are presented as real.</p></section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">WHERE CHANGE BEGINS</div><h2>Find your way to<br/><em>make a difference.</em></h2></div><p>Choose an area you care about. Every contribution—big or small—moves us towards a more sustainable future.</p></div>{InitiativeCards()}</section>
    <section className="home-events"><div className="section-head"><div><div className="eyebrow">TAKE PART LOCALLY</div><h2>Good things happen<br/><em>when we show up.</em></h2></div><button className="btn btn-outline" onClick={()=>go('programs')}>View programs <ArrowRight size={16}/></button></div>{events.length?<div className="event-list">{events.slice(0,3).map(ev=>EventRow({ev}))}</div>:<div className="empty-state"><CalendarDays size={28}/><h3>New community events are on the way</h3><p>Published events will appear here once an organizer adds them.</p><button className="btn btn-primary" onClick={()=>go('join')}>Register your interest</button></div>}</section>
    <section className="cta"><div className="cta-leaf"><Leaf size={50}/></div><div><div className="eyebrow">THE FUTURE IS A SHARED PROJECT</div><h2>Let's make good things <em>grow.</em></h2><p>One community. Countless ways to help.</p></div><button className="btn btn-light" onClick={()=>go('join')}>Become a volunteer <ArrowUpRight size={18}/></button></section></>;

  const EventRow=({ev})=><article className="event-row"><div className="event-date"><strong>{new Date(ev.event_date).getDate()}</strong><span>{new Date(ev.event_date).toLocaleDateString(undefined,{month:'short'})}</span></div><div><h3>{ev.title||ev.programs?.title}</h3><p>{ev.description||ev.programs?.category||'Community environmental activity'}</p><small><MapPin size={13}/>{ev.venue||'Venue to be announced'}</small></div><button className="btn btn-outline" onClick={()=>registerEvent(ev.id)}>Register <ArrowUpRight size={15}/></button></article>;

  const Initiatives=()=> <PageHero eyebrow="OUR AREAS OF ACTION" title={<>One planet.<br/><em>Many ways to help.</em></>} intro="Explore practical sustainability initiatives and discover how your time, knowledge and everyday choices can support positive change." >{InitiativeCards()}<div className="info-banner"><Globe2/><div><h3>Start with what matters to you</h3><p>Choose an initiative, find a local program and take your first step with the community.</p></div><button className="btn btn-primary" onClick={()=>go('programs')}>Explore programs</button></div></PageHero>;

  const Programs=()=> <PageHero eyebrow="COMMUNITY PROGRAMS & CLEANLINESS DRIVES" title={<>Make change<br/><em>happen together.</em></>} intro="Discover community activities and register your interest. Event details shown here are published by EcoHub organizers."><div className="filter-bar"><div className="search-box"><Search size={17}/><input placeholder="Search programs..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{[...new Set((programs.length?programs:samplePrograms).map(p=>p.category).filter(Boolean))].map(c=><option key={c}>{c}</option>)}</select></div>{ProgramCards({items:filteredPrograms})}<div className="subsection-head"><div className="eyebrow">UPCOMING EVENTS</div><h2>Save a date. <em>Join the action.</em></h2></div>{events.length?<div className="event-list">{events.map(ev=>EventRow({ev}))}</div>:<div className="empty-state"><CalendarDays size={28}/><h3>No published upcoming events yet</h3><p>Event dates, venues and registration links will appear here after an organizer publishes them. You can still register your interest in volunteering.</p><button className="btn btn-primary" onClick={()=>go('join')}>Join as a volunteer</button></div>}</PageHero>;

  const Join=()=> <PageHero eyebrow="BECOME PART OF THE CHANGE" title={<>Your community.<br/><em>Your impact.</em></>} intro="Share what you care about and how you would like to contribute. You can also use the organization’s Google Form if it has been configured."><div className="join-layout"><div className="join-copy"><div className="join-icon"><HandHeart size={35}/></div><h2>There’s a place for <em>everyone.</em></h2><p>Whether you are a student, working professional, educator or community member, your time and ideas can help environmental initiatives grow.</p><ul className="check-list"><li>Participate in cleanliness drives</li><li>Support recycling and awareness activities</li><li>Share skills and local knowledge</li><li>Help build stronger community programs</li></ul><div className="privacy-note"><ShieldCheck size={18}/><span>Only share information needed to coordinate volunteering. Do not submit sensitive personal information.</span></div></div><div className="form-card join-form"><h3>Volunteer registration</h3><form onSubmit={submitVolunteer}><div className="form-row"><input required placeholder="Full name" value={volunteer.full_name} onChange={e=>setVolunteer({...volunteer,full_name:e.target.value})}/><input required type="email" placeholder="Email address" value={volunteer.email} onChange={e=>setVolunteer({...volunteer,email:e.target.value})}/></div><div className="form-row"><input placeholder="Contact number" value={volunteer.contact_number} onChange={e=>setVolunteer({...volunteer,contact_number:e.target.value})}/><input required placeholder="City and location" value={volunteer.city} onChange={e=>setVolunteer({...volunteer,city:e.target.value})}/></div><label className="field-label">Areas of interest</label><div className="interest-options">{['Waste management','Recycling','Renewable energy','Water conservation','Food waste','Tree plantation','Cleanliness drives'].map(x=><label key={x}><input type="checkbox" checked={volunteer.interests.includes(x)} onChange={e=>setVolunteer({...volunteer,interests:e.target.checked?[...volunteer.interests,x]:volunteer.interests.filter(v=>v!==x)})}/>{x}</label>)}</div><input placeholder="Skills and experience" value={volunteer.skills} onChange={e=>setVolunteer({...volunteer,skills:e.target.value})}/><input placeholder="Preferred community programs" value={volunteer.preferred_programs} onChange={e=>setVolunteer({...volunteer,preferred_programs:e.target.value})}/><input placeholder="Availability (days / times)" value={volunteer.availability} onChange={e=>setVolunteer({...volunteer,availability:e.target.value})}/><label className="checkbox-line"><input type="checkbox" checked={volunteer.cleanliness_drives} onChange={e=>setVolunteer({...volunteer,cleanliness_drives:e.target.checked})}/> I am willing to participate in cleanliness drives</label><button className="btn btn-primary" disabled={busy}>{busy?'Submitting…':'Submit volunteer registration'} <ArrowUpRight size={16}/></button></form>{GOOGLE_FORM_EMBED_URL?<div className="google-form"><h3>Or register using our Google Form</h3><iframe title="EcoHub volunteer registration Google Form" src={GOOGLE_FORM_EMBED_URL} loading="lazy"/></div>:<div className="google-placeholder"><strong>Google Form integration</strong><p>To enable the external form, add its published embed URL in <code>src/config.js</code>. A public form link can also be configured there.</p>{GOOGLE_FORM_PUBLIC_URL&&<a className="btn btn-outline" href={GOOGLE_FORM_PUBLIC_URL} target="_blank" rel="noreferrer">Open Google Form <ArrowUpRight size={15}/></a>}</div>}</div></div><div className="welcome-banner"><Sprout/><div><h3>Thank you for choosing to make a difference.</h3><p>After submitting, watch your email for any follow-up instructions from the EcoHub team.</p></div></div></PageHero>;

  const Dashboard=()=> <PageHero eyebrow="YOUR ECOHUB SPACE" title={<>Your actions.<br/><em>Your journey.</em></>} intro="Keep track of your community participation and the updates connected to your account.">{!user?<div className="empty-state"><Users size={30}/><h3>Sign in to view your volunteer dashboard</h3><p>Your registrations, event sign-ups and reports will be shown here.</p><button className="btn btn-primary" onClick={()=>setAuthOpen(true)}>Sign in</button></div>:<><div className="dashboard-welcome"><div className="profile-avatar">{(profile?.full_name||user.email||'E').slice(0,1).toUpperCase()}</div><div><span className="eyebrow">WELCOME BACK</span><h2>{profile?.full_name||user.user_metadata?.full_name||user.email}</h2><p>{profile?.role||'Community member'} · {user.email}</p></div><button className="btn btn-outline" onClick={()=>go('join')}>Update volunteer details</button></div><div className="dashboard-stats">{Stat({icon:CalendarDays,label:"Event registrations",value:registrations.length})}{Stat({icon:HandHeart,label:"Volunteer applications",value:applications.length})}{Stat({icon:ClipboardList,label:"Reports submitted",value:reports.length})}{Stat({icon:Award,label:"Verified achievements",value:"—"})}</div><div className="dashboard-columns"><div className="dashboard-panel"><h3>Registered events</h3>{registrations.length?registrations.map(r=><div className="mini-row" key={r.id}><CalendarDays/><div><strong>{r.events?.title||'Community event'}</strong><small>{r.events?.event_date?new Date(r.events.event_date).toLocaleDateString():'Date to be announced'}</small></div><span>{r.status||'Registered'}</span></div>):<p className="muted">Your event registrations will appear here.</p>}</div><div className="dashboard-panel"><h3>Volunteer applications</h3>{applications.length?applications.map(a=><div className="mini-row" key={a.id}><HandHeart/><div><strong>Volunteer registration</strong><small>{new Date(a.created_at).toLocaleDateString()}</small></div><span>{a.status}</span></div>):<p className="muted">No volunteer applications yet.</p>}<h3 className="panel-subtitle">Environmental reports</h3>{reports.length?reports.map(r=><div className="mini-row" key={r.id}><ClipboardList/><div><strong>{r.title}</strong><small>{r.category}</small></div><span>{r.status}</span></div>):<p className="muted">No reports submitted yet.</p>}</div></div><div className="dashboard-panel report-panel"><h3>Report an environmental concern</h3><p>Tell the community team about a local waste, water or environmental issue. Share only information you are comfortable providing.</p><form className="report-form" onSubmit={submitReport}><select name="category" required defaultValue=""><option value="" disabled>Choose a category</option><option>Waste management</option><option>Water conservation</option><option>Air quality</option><option>Green spaces</option><option>Other</option></select><input name="title" required maxLength="120" placeholder="Short report title"/><input name="area" maxLength="160" placeholder="Area or locality (optional)"/><textarea name="description" required minLength="10" maxLength="3000" rows="4" placeholder="Describe the concern and what you observed"/><button className="btn btn-primary" disabled={busy}>{busy?'Submitting…':'Submit environmental report'} <ArrowUpRight size={15}/></button></form></div></>}</PageHero>;

  const About=()=> <PageHero eyebrow="ABOUT ECOHUB" title={<>A greener future<br/><em>is a shared effort.</em></>} intro="EcoHub is a community-first platform designed to make environmental participation easier to discover, organize and sustain."><div className="about-grid"><article><span className="pillar-icon"><Globe2/></span><h3>Our vision</h3><p>Communities where sustainable choices are accessible, practical and part of everyday life.</p></article><article><span className="pillar-icon"><Sprout/></span><h3>Our mission</h3><p>Connect people, volunteers and organizations with meaningful environmental initiatives.</p></article><article><span className="pillar-icon"><Users/></span><h3>Why community matters</h3><p>Collective participation helps local knowledge, shared responsibility and consistent action grow.</p></article></div><div className="about-story"><div className="about-art"><TreePine size={110}/></div><div><div className="eyebrow">OUR APPROACH</div><h2>Make participation <em>simple and meaningful.</em></h2><p>EcoHub brings discovery, volunteering, event registration and contribution tracking into one accessible experience. The platform is designed to grow with local communities and environmental partners.</p><p>We believe progress should be transparent. Impact statistics and achievements should be based on verified records—not invented numbers or unverified claims.</p></div></div></PageHero>;

  const Admin=()=> <PageHero eyebrow="ORGANIZER WORKSPACE" title={<>Community<br/><em>management.</em></>} intro="Organizer tools for reviewing activity and publishing environmental programs.">{!isAdmin?<div className="empty-state"><ShieldCheck/><h3>Organizer access required</h3><p>This area is restricted to accounts assigned the organizer or admin role in Supabase.</p></div> :<><div className="admin-grid"><div className="dashboard-panel"><h3>Create a program</h3><form className="admin-form" onSubmit={createProgram}><input name="title" required placeholder="Program title"/><input name="category" required placeholder="Category (e.g. Recycling)"/><textarea name="description" required rows="3" placeholder="Program description"/><label className="checkbox-line"><input name="published" type="checkbox"/> Publish immediately</label><button className="btn btn-primary">Save program</button></form></div><div className="dashboard-panel"><h3>Schedule an event</h3><form className="admin-form" onSubmit={createEvent}><input name="title" required placeholder="Event title"/><input name="venue" placeholder="Venue or locality"/><input name="event_date" type="datetime-local" required/><textarea name="description" rows="3" placeholder="Event details"/><label className="checkbox-line"><input name="published" type="checkbox"/> Publish immediately</label><button className="btn btn-primary">Save event</button></form></div></div><div className="dashboard-panel admin-list"><h3>Volunteer applications ({adminApplications.length})</h3>{adminApplications.length?adminApplications.map(a=><div className="admin-row" key={a.id}><div><strong>{a.full_name}</strong><small>{a.email} · {a.city||'Location not provided'}</small></div><select value={a.status} onChange={e=>updateApplicationStatus(a.id,e.target.value)}><option value="submitted">Submitted</option><option value="under_review">Under review</option><option value="approved">Approved</option><option value="declined">Declined</option></select></div>):<p className="muted">No applications have been received yet.</p>}</div><div className="dashboard-panel admin-list"><h3>Environmental reports ({adminReports.length})</h3>{adminReports.length?adminReports.map(r=><div className="admin-row" key={r.id}><div><strong>{r.title}</strong><small>{r.category} · {r.area||'Area not provided'}</small></div><select value={r.status} onChange={e=>updateReportStatus(r.id,e.target.value)}><option value="submitted">Submitted</option><option value="under_review">Under review</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option></select></div>):<p className="muted">No reports have been submitted yet.</p>}</div><AdminAdvanced user={user} setNotice={setNotice}/></>}</PageHero>;

  const renderPage=()=>{
    switch(route){
      case 'home': return Home();
      case 'initiatives': return Initiatives();
      case 'programs': return Programs();
      case 'join': return Join();
      case 'dashboard': return Dashboard();
      case 'about': return About();
      case 'contact': return <ContactPage contact={contact} setContact={setContact} submitContact={submitContact} submitting={contactSubmitting}/>;
      case 'advanced': return <AdvancedHub user={user} isAdmin={isAdmin} setNotice={setNotice} go={go}/>;
      case 'ai': return <EcoTools user={user} setNotice={setNotice}/>;
      case 'intelligence': return <CommunityIntelligence user={user} setNotice={setNotice}/>;
      case 'field-studio': return <OrganizerStudio user={user} isAdmin={isAdmin} setNotice={setNotice}/>;
      case 'impact': return <ImpactDashboard user={user} isAdmin={isAdmin} setNotice={setNotice}/>;
      case 'forum': return <PublicForum user={user} profile={profile} isAdmin={isAdmin} setNotice={setNotice}/>;
      case 'news': return <NewsPage/>;
      case 'admin': return Admin();
      default: return Home();
    }
  };
  return <div className={dark?'app dark':'app'}><a className="skip-link" href="#main-content">Skip to main content</a>{Header()}<main id="main-content">{renderPage()}</main>{Footer()}{notice&&<div className="toast" role="status"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}{presentationMode&&<section className="presentation-mode" role="dialog" aria-modal="true" aria-label="EcoHub presentation screen">
    <div className="presentation-ambient presentation-ambient-one"/><div className="presentation-ambient presentation-ambient-two"/>
    <button ref={presentationExitRef} className="presentation-exit" type="button" onClick={closePresentationMode} aria-label="Exit presentation mode"><X size={22}/> <span>Exit presentation</span></button>
    <div className="presentation-content">
      <div className="presentation-orbit presentation-orbit-one"/><div className="presentation-orbit presentation-orbit-two"/>
      <div className="presentation-logo-mark" aria-hidden="true"><span className="presentation-mark-orbit"/><Globe2 className="presentation-globe" strokeWidth={1.05}/><Leaf className="presentation-leaf" strokeWidth={1.35}/><span className="presentation-spark presentation-spark-one"/><span className="presentation-spark presentation-spark-two"/></div>
      <div className="presentation-wordmark">eco<span>hub</span></div>
      <div className="presentation-rule"><span/></div>
      <p className="presentation-tagline">A PLATFORM FOR A SUSTAINABLE FUTURE</p>
      <p className="presentation-subtitle">Connecting people. Growing communities. Protecting our planet.</p>
    </div>
    <div className="presentation-footer"><span>ONE PLANET</span><i>·</i><span>ONE COMMUNITY</span><i>·</i><span>COUNTLESS WAYS TO MAKE A DIFFERENCE</span></div>
  </section>}{authOpen&&<div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="auth-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAuthOpen(false)} aria-label="Close"><X/></button><div className="eyebrow">WELCOME TO ECOHUB</div><h2>{authMode==='login'?'Good to see you.':'Join the movement.'}</h2><p>Sign in or create an account to take part in community action.</p><form onSubmit={authenticate}>{authMode==='signup'&&<input required placeholder="Full name" value={fullName} onChange={e=>setFullName(e.target.value)}/>}<input required type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><input required minLength="8" type="password" placeholder="Password (at least 8 characters)" value={password} onChange={e=>setPassword(e.target.value)}/><button className="btn btn-primary" disabled={busy}>{busy?'Please wait…':authMode==='login'?'Sign in':'Create account'}</button></form><button className="switch-auth" onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}>{authMode==='login'?'New here? Create an account':'Already registered? Sign in'}</button></div></div>}</div>;
}

createRoot(document.getElementById('root')).render(<App/>);
