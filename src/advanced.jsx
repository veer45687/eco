import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Award, BadgeCheck, BookOpen, CalendarDays, Calculator, Camera, CheckCircle2,
  Clock3, Droplets, ExternalLink, Flag, Globe2, HeartHandshake, Leaf, MapPin,
  MessageCircle, Recycle, Send, ShieldCheck, Sprout, Trophy, Users, WalletCards,
  Waves, XCircle
} from 'lucide-react';

const tabs = [
  ['impact','My impact',Leaf],['missions','Missions',Sprout],['map','Eco map',MapPin],
  ['report','Report issue',Flag],['learn','Learn',BookOpen],['calendar','Calendar',CalendarDays],
  ['community','Community',Users],['exchange','Green exchange',Recycle],['assistant','Eco assistant',MessageCircle],
  ['inbox','Notifications',BadgeCheck],['gallery','Gallery',Camera],['tools','Eco calculators',Calculator]
];
const guides = [
  {title:'Separate waste at source',category:'Waste',summary:'Keep wet, dry and domestic hazardous waste separate. Follow the collection rules used by your local authority.',content:'Wet or biodegradable waste can often be composted. Keep clean and dry paper, cardboard, metal and suitable plastics separate for authorized recycling. Batteries, e-waste, medicines and sanitary waste need separate handling according to local rules. Rinse containers when practical and never mix sharp or hazardous waste into ordinary recyclables.'},
  {title:'Save water every day',category:'Water',summary:'Find and fix leaks, use water thoughtfully and reuse suitable greywater where safe.',content:'Track household water use, repair leaking taps, use a bucket where practical and water plants during cooler parts of the day. Do not reuse water that may contain chemicals or pathogens on food crops. Rainwater harvesting should follow local building and public-health guidance.'},
  {title:'Use energy more efficiently',category:'Energy',summary:'Switch off idle devices, choose efficient appliances and use daylight when possible.',content:'Use LED lighting, set cooling equipment responsibly, maintain appliances and avoid leaving chargers and devices powered unnecessarily. Where available, compare appliance energy labels before purchasing. Rooftop solar feasibility depends on roof condition, local rules and a qualified installer.'},
  {title:'Reduce food waste',category:'Food',summary:'Plan meals, store food safely and share surplus through trusted local channels.',content:'Plan purchases, understand date labels, store food at safe temperatures and use leftovers promptly. Compost suitable unavoidable food scraps. Do not donate food if safe handling, storage or expiry cannot be assured.'}
];
const copy = {
 en:{title:'Your environmental action, in one place',intro:'Verified contributions, local opportunities and practical learning—connected to your EcoHub account.',login:'Sign in to unlock your personal impact and participation tools.',points:'EcoPoints',verified:'Verified actions',hours:'Volunteer hours',trees:'Trees recorded',waste:'Recycled quantity',water:'Water saved',missions:'Active eco missions',map:'Verified local places',report:'Report an environmental issue',learn:'Eco learning centre',calendar:'Upcoming events',community:'Community groups',exchange:'Reuse and exchange',assistant:'Ask the Eco Assistant',inbox:'Your notifications',gallery:'Community gallery',tools:'Impact estimators'},
 hi:{title:'आपकी पर्यावरणीय भागीदारी, एक ही जगह',intro:'सत्यापित योगदान, स्थानीय अवसर और उपयोगी सीख—आपके EcoHub खाते से जुड़े हुए।',login:'व्यक्तिगत प्रभाव और भागीदारी सुविधाओं के लिए साइन इन करें।',points:'इको पॉइंट्स',verified:'सत्यापित गतिविधियाँ',hours:'स्वयंसेवा घंटे',trees:'दर्ज किए गए पेड़',waste:'रीसायकल मात्रा',water:'बचाया गया पानी',missions:'सक्रिय इको मिशन',map:'सत्यापित स्थानीय स्थान',report:'पर्यावरणीय समस्या दर्ज करें',learn:'इको लर्निंग सेंटर',calendar:'आगामी कार्यक्रम',community:'सामुदायिक समूह',exchange:'पुनः उपयोग और विनिमय',assistant:'इको सहायक से पूछें',inbox:'आपकी सूचनाएँ',gallery:'सामुदायिक गैलरी',tools:'पर्यावरण कैलकुलेटर'}
};

export function AdvancedHub({user,isAdmin,setNotice,go}) {
  const [tab,setTab]=useState('impact');
  const [lang,setLang]=useState('en');
  const [summary,setSummary]=useState(null);
  const [ledger,setLedger]=useState([]);
  const [challenges,setChallenges]=useState([]);
  const [completions,setCompletions]=useState([]);
  const [places,setPlaces]=useState([]);
  const [resources,setResources]=useState([]);
  const [events,setEvents]=useState([]);
  const [groups,setGroups]=useState([]);
  const [listings,setListings]=useState([]);
  const [notifications,setNotifications]=useState([]);
  const [gallery,setGallery]=useState([]);
  const [certificates,setCertificates]=useState([]);
  const [reviewQueue,setReviewQueue]=useState([]);
  const [loading,setLoading]=useState(false);
  const [busy,setBusy]=useState(false);
  const [assistantQuestion,setAssistantQuestion]=useState('');
  const [assistantAnswer,setAssistantAnswer]=useState('');
  const [reportPhoto,setReportPhoto]=useState(null);
  const [marketPhoto,setMarketPhoto]=useState(null);
  const [galleryPhoto,setGalleryPhoto]=useState(null);
  const [filters,setFilters]=useState({place:'all',category:'all'});
  const t=copy[lang];

  async function refresh(){
    if(!supabase)return;
    setLoading(true);
    const jobs=[
      supabase.from('eco_challenges').select('*').eq('published',true).order('ends_at'),
      supabase.from('challenge_completions').select('id,challenge_id,status,created_at').eq('user_id',user?.id||'00000000-0000-0000-0000-000000000000'),
      supabase.from('eco_locations').select('*').eq('verified',true).order('name'),
      supabase.from('learning_resources').select('*').eq('published',true).order('created_at',{ascending:false}),
      supabase.from('events').select('id,title,description,venue,event_date,latitude,longitude,category').eq('published',true).gte('event_date',new Date().toISOString()).order('event_date'),
      supabase.from('eco_groups').select('*').eq('approved',true).order('created_at',{ascending:false}),
      supabase.from('marketplace_listings').select('id,title,description,category,condition,city,photo_path,created_at').eq('status','approved').order('created_at',{ascending:false}),
      supabase.from('eco_gallery').select('id,title,description,image_path,created_at').eq('approved',true).order('created_at',{ascending:false}),
    ];
    if(user){
      jobs.push(supabase.rpc('get_my_eco_summary'));
      jobs.push(supabase.from('eco_points_ledger').select('id,points,reason,created_at').eq('user_id',user.id).gte('created_at',new Date(Date.now()-365*24*60*60*1000).toISOString()).order('created_at',{ascending:false}).limit(1000));
      jobs.push(supabase.from('eco_notifications').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(30));
      jobs.push(supabase.from('eco_certificates').select('*').eq('user_id',user.id).order('issued_at',{ascending:false}));
    }
    if(isAdmin){
      jobs.push(supabase.from('challenge_completions').select('id,challenge_id,user_id,evidence_note,status,created_at,eco_challenges(title,points)').eq('status','pending').order('created_at',{ascending:false}));
    }
    const results=await Promise.all(jobs);
    const base=[setChallenges,setCompletions,setPlaces,setResources,setEvents,setGroups,setListings,setGallery];
    results.slice(0,8).forEach((r,i)=>{if(r.error)setNotice('Could not load '+['challenges','challenge progress','locations','learning resources','events','groups','exchange listings','gallery'][i]+': '+r.error.message);else base[i](r.data||[]);});
    if(!results[6].error){const signed=await Promise.all((results[6].data||[]).map(async item=>{if(!item.photo_path)return item;const {data}=await supabase.storage.from('ecohub-marketplace').createSignedUrl(item.photo_path,3600);return {...item,photo_url:data?.signedUrl||null};}));setListings(signed);}
    if(!results[7].error){const signed=await Promise.all((results[7].data||[]).map(async item=>{const {data}=await supabase.storage.from('ecohub-gallery').createSignedUrl(item.image_path,3600);return {...item,photo_url:data?.signedUrl||null};}));setGallery(signed);}
    let n=8;
    if(user){
      if(!results[n].error)setSummary(results[n].data);else setNotice('Impact summary is unavailable: '+results[n].error.message);n++;
      if(!results[n].error)setLedger(results[n].data||[]);n++;
      if(!results[n].error)setNotifications(results[n].data||[]);n++;
      if(!results[n].error)setCertificates(results[n].data||[]);n++;
    }
    if(isAdmin&&results[n]&&!results[n].error)setReviewQueue(results[n].data||[]);
    setLoading(false);
  }
  useEffect(()=>{refresh();},[user?.id,isAdmin]);
  const challengeById=useMemo(()=>Object.fromEntries(challenges.map(c=>[c.id,c])),[challenges]);
  const totalPoints=summary?.eco_points??ledger.reduce((sum,x)=>sum+x.points,0);
  const monthlyPoints=useMemo(()=>{const now=new Date();return Array.from({length:12},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-11+i,1);const points=ledger.filter(x=>{const xDate=new Date(x.created_at);return xDate.getFullYear()===d.getFullYear()&&xDate.getMonth()===d.getMonth();}).reduce((sum,x)=>sum+x.points,0);return {label:d.toLocaleDateString(undefined,{month:'short'}),points,key:d.getFullYear()+'-'+d.getMonth()};});},[ledger]);
  const level=totalPoints>=1000?'Eco Champion':totalPoints>=500?'Planet Protector':totalPoints>=150?'Green Guardian':'Eco Starter';

  async function submitChallenge(challengeId,evidence){
    if(!user){setNotice('Sign in to submit challenge evidence.');return;}
    setBusy(true);let evidencePath=null;
    if(evidence?.file){
      const file=evidence.file;
      if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5*1024*1024){setBusy(false);setNotice('Choose a JPG, PNG or WebP image under 5 MB.');return;}
      evidencePath=user.id+'/challenge-'+challengeId+'-'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
      const upload=await supabase.storage.from('ecohub-report-evidence').upload(evidencePath,file,{contentType:file.type,upsert:false});
      if(upload.error){setBusy(false);setNotice('Evidence upload failed: '+upload.error.message);return;}
    }
    const {error}=await supabase.from('challenge_completions').insert({challenge_id:challengeId,user_id:user.id,evidence_note:evidence?.note||null,evidence_path:evidencePath});
    setBusy(false);setNotice(error?error.message:'Challenge evidence submitted. EcoPoints are added only after organizer verification.');if(!error)refresh();
  }
  async function reviewChallenge(id,status){
    if(!isAdmin)return;
    const {error}=await supabase.from('challenge_completions').update({status,reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq('id',id);
    setNotice(error?'Review failed: '+error.message:'Challenge evidence reviewed.');if(!error)refresh();
  }
  async function submitIssue(e){
    e.preventDefault();if(!user){setNotice('Sign in to submit an environmental report.');return;}
    const fd=new FormData(e.currentTarget);setBusy(true);let photoPath=null;
    if(reportPhoto){
      if(!/^image\/(jpeg|png|webp)$/.test(reportPhoto.type)||reportPhoto.size>5*1024*1024){setBusy(false);setNotice('Choose a JPG, PNG or WebP photo under 5 MB.');return;}
      photoPath=user.id+'/report-'+Date.now()+'-'+reportPhoto.name.replace(/[^a-zA-Z0-9._-]/g,'_');
      const upload=await supabase.storage.from('ecohub-report-evidence').upload(photoPath,reportPhoto,{contentType:reportPhoto.type,upsert:false});
      if(upload.error){setBusy(false);setNotice('Photo upload failed: '+upload.error.message);return;}
    }
    const lat=fd.get('latitude')?Number(fd.get('latitude')):null,lon=fd.get('longitude')?Number(fd.get('longitude')):null;
    if((lat===null)!==(lon===null)|| (lat!==null&&(!Number.isFinite(lat)||Math.abs(lat)>90||Math.abs(lon)>180))){setBusy(false);setNotice('Enter both valid latitude and longitude, or leave both blank.');return;}
    const {error}=await supabase.from('environmental_reports').insert({user_id:user.id,category:fd.get('category'),title:fd.get('title'),description:fd.get('description'),area:fd.get('area')||null,latitude:lat,longitude:lon,photo_path:photoPath});
    setBusy(false);setNotice(error?'Report failed: '+error.message:'Your report is submitted. Organizers will review it.');if(!error){e.currentTarget.reset();setReportPhoto(null);go('dashboard');}
  }
  async function createGroup(e){
    e.preventDefault();if(!user){setNotice('Sign in to propose a community group.');return;}
    const fd=new FormData(e.currentTarget);const {error}=await supabase.from('eco_groups').insert({name:fd.get('name'),description:fd.get('description'),group_type:fd.get('group_type'),city:fd.get('city'),created_by:user.id,approved:false});
    setNotice(error?error.message:'Group submitted for organizer approval.');if(!error)e.currentTarget.reset();
  }
  async function joinGroup(groupId){
    if(!user){setNotice('Sign in to request group membership.');return;}
    const {error}=await supabase.from('eco_group_members').insert({group_id:groupId,user_id:user.id});
    setNotice(error?(error.code==='23505'?'You already requested or joined this group.':error.message):'Membership request sent for approval.');
  }
  async function submitGallery(e){
    e.preventDefault();if(!user){setNotice('Sign in to share a campaign photograph.');return;}
    if(!galleryPhoto){setNotice('Choose a campaign photograph first.');return;}
    if(!/^image\/(jpeg|png|webp)$/.test(galleryPhoto.type)||galleryPhoto.size>8*1024*1024){setNotice('Choose a JPG, PNG or WebP image under 8 MB.');return;}
    const form=e.currentTarget;const fd=new FormData(form);setBusy(true);
    const path=user.id+'/gallery-'+Date.now()+'-'+galleryPhoto.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    const upload=await supabase.storage.from('ecohub-gallery').upload(path,galleryPhoto,{contentType:galleryPhoto.type,upsert:false});
    if(upload.error){setBusy(false);setNotice('Gallery photo upload failed: '+upload.error.message);return;}
    const {error}=await supabase.from('eco_gallery').insert({title:fd.get('title'),description:fd.get('description'),image_path:path,uploaded_by:user.id,approved:false});
    setBusy(false);setNotice(error?'Gallery submission failed: '+error.message:'Photo submitted for organizer approval.');if(!error){form.reset();setGalleryPhoto(null);refresh();}
  }
  async function createListing(e){
    e.preventDefault();if(!user){setNotice('Sign in to post a reuse listing.');return;}
    const fd=new FormData(e.currentTarget);setBusy(true);let photoPath=null;
    if(marketPhoto){
      if(!/^image\/(jpeg|png|webp)$/.test(marketPhoto.type)||marketPhoto.size>5*1024*1024){setBusy(false);setNotice('Choose a JPG, PNG or WebP photo under 5 MB.');return;}
      photoPath=user.id+'/listing-'+Date.now()+'-'+marketPhoto.name.replace(/[^a-zA-Z0-9._-]/g,'_');
      const upload=await supabase.storage.from('ecohub-marketplace').upload(photoPath,marketPhoto,{contentType:marketPhoto.type,upsert:false});
      if(upload.error){setBusy(false);setNotice('Photo upload failed: '+upload.error.message);return;}
    }
    const {error}=await supabase.from('marketplace_listings').insert({user_id:user.id,title:fd.get('title'),description:fd.get('description'),category:fd.get('category'),condition:fd.get('condition'),city:fd.get('city'),photo_path:photoPath,status:'pending'});
    setBusy(false);setNotice(error?error.message:'Listing sent for moderation. It will appear after approval.');if(!error){e.currentTarget.reset();setMarketPhoto(null);}
  }
  async function askAssistant(e){
    e.preventDefault();const q=assistantQuestion.trim();if(!q)return;
    const rules=[
      [/plastic|प्लास्टिक/i,'Reduce single-use items first. Keep clean, dry and accepted plastics separate; check your municipal collection rules because not every plastic type is recyclable locally. Never burn plastic.'],
      [/water|पानी/i,'Repair leaks, turn taps off when not in use, use water-efficient fixtures and reuse suitable greywater only where it is safe. Local water-quality and public-health guidance should take priority.'],
      [/energy|electric|बिजली/i,'Use LED lights, switch off idle devices, choose efficient appliances and make use of daylight. Compare verified energy labels before buying equipment.'],
      [/food|खाना/i,'Plan meals, store food safely, use leftovers promptly and compost suitable unavoidable scraps. Share surplus only through a trusted service that can maintain food safety.'],
      [/tree|पेड़|plant/i,'Choose native species suited to your soil and water availability, obtain permission for the site, and plan long-term watering and care before planting.'],
      [/waste|garbage|कचरा|recycl/i,'Separate wet, dry and domestic hazardous waste. Keep recyclables clean and dry, and send e-waste, batteries and hazardous materials to authorized collection points.']
    ];
    const found=rules.find(([pattern])=>pattern.test(q));
    setAssistantAnswer(found?found[1]:'A useful starting point is to reduce consumption, reuse items safely, separate waste at source and follow your local authority’s environmental guidance. If you share the topic and your locality (without private details), I can narrow the educational suggestions.');
  }
  async function markRead(id){const {error}=await supabase.from('eco_notifications').update({read_at:new Date().toISOString()}).eq('id',id);if(!error)refresh();}
  const visiblePlaces=places.filter(p=>(filters.place==='all'||p.category===filters.place)&&(!filters.category||filters.category==='all'||(p.city||'').toLowerCase().includes(filters.category.toLowerCase())));
  const futureEvents=events.filter(e=>new Date(e.event_date)>new Date());
  const openMap=(lat,lon)=>window.open('https://www.openstreetmap.org/?mlat='+encodeURIComponent(lat)+'&mlon='+encodeURIComponent(lon)+'#map=16/'+encodeURIComponent(lat)+'/'+encodeURIComponent(lon),'_blank','noopener,noreferrer');
  const Panel=({children,className=''})=><section className={'advanced-panel '+className}>{children}</section>;
  const titleFor=(key)=>({impact:'Personal impact dashboard',missions:t.missions,map:t.map,report:t.report,learn:t.learn,calendar:t.calendar,community:t.community,exchange:t.exchange,assistant:t.assistant,inbox:t.inbox,gallery:t.gallery,tools:t.tools}[key]);
  const stat=(label,value,unit='')=><div className="advanced-stat"><strong>{value??'—'}{unit}</strong><span>{label}</span></div>;

  return <div className="advanced-hub">
    <div className="advanced-heading"><div><span className="eyebrow">ECOHUB ECOSYSTEM</span><h1>{t.title}</h1><p>{t.intro}</p></div><label className="language-switch"><Globe2 size={16}/><select value={lang} onChange={e=>setLang(e.target.value)} aria-label="Language"><option value="en">English</option><option value="hi">हिन्दी</option></select></label></div>
    {!user&&<div className="advanced-signin"><ShieldCheck/><div><strong>{t.login}</strong><p>Explore public learning content and published opportunities; personal records remain private.</p></div></div>}
    <div className="advanced-layout"><nav className="advanced-tabs" aria-label="EcoHub advanced features">{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'selected':''} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</nav>
    <div className="advanced-content"><div className="advanced-content-head"><h2>{titleFor(tab)}</h2><button className="advanced-refresh" onClick={refresh} disabled={loading}>{loading?'Loading…':'Refresh data'}</button></div>
    {tab==='impact'&&<><Panel><div className="impact-level"><div><span className="eyebrow">YOUR RECOGNITION LEVEL</span><h3>{user?level:'EcoHub member'}</h3><p>Points are earned only through verified records.</p></div><div className="points-orb"><Trophy size={23}/><strong>{user?totalPoints:'—'}</strong><small>{t.points}</small></div></div><div className="advanced-stats">{stat(t.points,user?totalPoints:null)}{stat(t.verified,summary?.verified_contributions)}{stat(t.hours,summary?.volunteer_hours)}{stat(t.trees,summary?.trees_planted)}{stat(t.waste,summary?.waste_recycled)}{stat(t.water,summary?.water_saved)}{stat('Programs attended',summary?.programs_attended)}</div></Panel><Panel><h3>Monthly EcoPoints trend</h3><div className="points-chart">{monthlyPoints.map(m=><div className="points-chart-column" key={m.key}><div className="points-chart-bar" style={{height:(m.points?Math.max(5,Math.min(100,m.points/Math.max(1,...monthlyPoints.map(x=>x.points))*100)):2)+'%'}} title={m.points+' points'}></div><small>{m.label}</small></div>)}</div><p className="muted">Monthly totals from your recorded EcoPoints ledger.</p></Panel><Panel><h3>Recent verified activity</h3>{ledger.length?ledger.map(x=><div className="advanced-row" key={x.id}><span><CheckCircle2/>{x.reason}</span><strong>+{x.points} pts</strong><small>{new Date(x.created_at).toLocaleDateString()}</small></div>):<p className="muted">No verified EcoPoints yet. Complete a mission or take part in an event; points appear after organizer verification.</p>}</Panel></>}
    {tab==='missions'&&<><div className="advanced-grid">{challenges.map(c=>{const done=completions.find(x=>x.challenge_id===c.id);return <Panel key={c.id}><span className="advanced-chip">{c.category} · {c.cadence}</span><h3>{c.title}</h3><p>{c.description}</p><div className="mission-footer"><strong>+{c.points} EcoPoints</strong><span>{done?done.status:'Not submitted'}</span></div>{!done&&user&&<form onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);submitChallenge(c.id,{note:fd.get('note'),file:fd.get('file')});}}><textarea name="note" maxLength="800" placeholder="Briefly describe what you did (optional evidence note)"/><input name="file" type="file" accept="image/jpeg,image/png,image/webp"/><button className="eco-action" disabled={busy}>Submit for verification</button></form>}{!user&&<p className="muted">Sign in to submit evidence.</p>}</Panel>})}{!challenges.length&&<Panel><p>No active challenges have been published yet. Organizers can publish real missions from the admin tools.</p></Panel>}</div>{isAdmin&&<Panel><h3>Review challenge submissions</h3>{reviewQueue.length?reviewQueue.map(x=><div className="advanced-row" key={x.id}><span>{x.eco_challenges?.title||'Challenge'} · {x.evidence_note||'No note provided'}</span><button onClick={()=>reviewChallenge(x.id,'approved')}>Approve</button><button onClick={()=>reviewChallenge(x.id,'rejected')}>Reject</button></div>):<p className="muted">No pending submissions.</p>}</Panel>}</>}
    {tab==='map'&&<Panel><p>Only verified places published by EcoHub organizers are shown. Select a place to open its coordinates in OpenStreetMap.</p><div className="advanced-filters"><select value={filters.place} onChange={e=>setFilters({...filters,place:e.target.value})}><option value="all">All place types</option>{['cleanliness_drive','recycling_centre','tree_plantation','ngo','waste_facility','community_project'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select><input placeholder="Filter by city" value={filters.category==='all'?'':filters.category} onChange={e=>setFilters({...filters,category:e.target.value||'all'})}/></div><div className="eco-leaflet-map"><MapContainer key={filters.place+'-'+filters.category+'-'+visiblePlaces.length} center={visiblePlaces.length?[visiblePlaces[0].latitude,visiblePlaces[0].longitude]:[22.9734,78.6569]} zoom={visiblePlaces.length?11:5} scrollWheelZoom={false} style={{height:'360px',width:'100%'}}><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{visiblePlaces.map(p=><CircleMarker key={p.id} center={[p.latitude,p.longitude]} radius={9} pathOptions={{color:'#315f3c',fillColor:'#78a66b',fillOpacity:.9}}><Popup><strong>{p.name}</strong><br/>{p.category.replaceAll('_',' ')}<br/>{p.address}<br/>{p.city||''}<br/><a href={'https://www.openstreetmap.org/?mlat='+p.latitude+'&mlon='+p.longitude} target="_blank" rel="noreferrer">Open directions</a></Popup></CircleMarker>)}</MapContainer></div>{visiblePlaces.length?visiblePlaces.map(p=><div className="advanced-row" key={p.id}><span><MapPin/>{p.name}<small>{p.category.replaceAll('_',' ')} · {p.address} · {p.city||''}</small></span><button onClick={()=>openMap(p.latitude,p.longitude)}>Navigate <ExternalLink size={14}/></button></div>):<p className="muted">No verified places match this filter yet. The map is centred on India until organizers publish verified locations.</p>}</Panel>}
    {tab==='report'&&<Panel><p>Submit an environmental concern with an optional photograph and optional coordinates. Reports are private to you and authorized organizers.</p><form className="advanced-form" onSubmit={submitIssue}><select name="category" required><option value="">Select issue type</option><option>Garbage dumping</option><option>Water wastage</option><option>Plastic pollution</option><option>Overflowing dustbin</option><option>Environmental damage</option><option>Other</option></select><input name="title" required maxLength="120" placeholder="Short title"/><input name="area" maxLength="160" placeholder="Area or locality (optional)"/><textarea name="description" required minLength="10" maxLength="3000" placeholder="Describe the issue"/><label>Photo evidence (JPG, PNG or WebP; max 5 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setReportPhoto(e.target.files?.[0]||null)}/></label><div className="coordinate-fields"><input name="latitude" type="number" min="-90" max="90" step="any" placeholder="Latitude (optional)"/><input name="longitude" type="number" min="-180" max="180" step="any" placeholder="Longitude (optional)"/></div><button className="eco-action" disabled={busy}>Submit report</button></form></Panel>}
    {tab==='learn'&&<div className="advanced-grid">{[...guides,...resources.map(r=>({title:r.title,category:r.category,summary:r.summary,content:r.content,resource_url:r.resource_url}))].map((r,i)=><Panel key={r.title+i}><span className="advanced-chip">{r.category}</span><h3>{r.title}</h3><p>{r.summary}</p><details><summary>Read guide</summary><p>{r.content}</p></details>{r.resource_url&&<a href={r.resource_url} target="_blank" rel="noreferrer">Open resource <ExternalLink size={14}/></a>}</Panel>)}</div>}
    {tab==='calendar'&&<Panel><p>Upcoming published events from the EcoHub database.</p>{futureEvents.length?futureEvents.map(e=><div className="advanced-row" key={e.id}><span><CalendarDays/>{e.title}<small>{new Date(e.event_date).toLocaleString()} · {e.venue||'Venue to be announced'}</small></span><button onClick={()=>go('programs')}>Event details</button></div>):<p className="muted">No upcoming events have been published. Sample dates are never presented as real events.</p>}</Panel>}
    {tab==='community'&&<><Panel><h3>Find a community group</h3>{groups.length?groups.map(g=><div className="advanced-row" key={g.id}><span><Users/>{g.name}<small>{g.group_type} · {g.city||'Location not specified'} · {g.description}</small></span><button onClick={()=>joinGroup(g.id)}>Request to join</button></div>):<p className="muted">No approved groups are listed yet.</p>}</Panel><Panel><h3>Propose a group</h3><form className="advanced-form" onSubmit={createGroup}><input name="name" required maxLength="100" placeholder="Group name"/><select name="group_type"><option value="community">Community</option><option value="school">School</option><option value="college">College</option><option value="ngo">NGO</option><option value="other">Other</option></select><input name="city" placeholder="City or locality"/><textarea name="description" required maxLength="1000" placeholder="Purpose and activities"/><button className="eco-action">Submit for approval</button></form></Panel></>}
    {tab==='exchange'&&<><Panel><h3>Available reusable items</h3>{listings.length?listings.map(l=><div className="advanced-row marketplace-row" key={l.id}><span>{l.photo_url&&<img className="marketplace-thumb" src={l.photo_url} alt={l.title}/>}<Recycle/>{l.title}<small>{l.category} · {l.condition} · {l.city||'Location not provided'} · {l.description}</small></span><span>In-app contact request</span></div>):<p className="muted">No approved listings are available yet.</p>}</Panel><Panel><h3>Offer an item for reuse</h3><p>Do not post home addresses, phone numbers or sensitive personal details. Listings are reviewed before publication.</p><form className="advanced-form" onSubmit={createListing}><input name="title" required minLength="3" maxLength="100" placeholder="Item title"/><select name="category"><option>Books</option><option>Clothing</option><option>Electronics</option><option>Furniture</option><option>Reusable materials</option><option>Other</option></select><select name="condition"><option value="good">Good</option><option value="new">New</option><option value="usable">Usable</option><option value="materials">Recyclable materials</option></select><input name="city" placeholder="City only (not street address)"/><textarea name="description" required minLength="10" maxLength="2000" placeholder="Describe the item and safe handover options"/><label>Optional photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setMarketPhoto(e.target.files?.[0]||null)}/></label><button className="eco-action" disabled={busy}>Submit listing for review</button></form></Panel></>}
    {tab==='assistant'&&<Panel><p>Educational suggestions only. For local rules or health and safety questions, follow official local guidance. No personal data is required.</p><form className="assistant-form" onSubmit={askAssistant}><textarea value={assistantQuestion} onChange={e=>setAssistantQuestion(e.target.value)} maxLength="500" placeholder="Ask about waste sorting, water saving, energy, trees or food waste…"/><button className="eco-action"><Send size={15}/> Ask</button></form>{assistantAnswer&&<div className="assistant-answer"><strong>EcoHub learning suggestion</strong><p>{assistantAnswer}</p><button onClick={()=>setNotice('Thanks. Please include the topic and what seems inaccurate; the EcoHub team can review educational content.')}>Report inaccurate guidance</button></div>}</Panel>}
    {tab==='inbox'&&<><Panel>{notifications.length?notifications.map(n=><div className={'advanced-row '+(n.read_at?'':'unread')} key={n.id}><span><BadgeCheck/>{n.title}<small>{n.message}</small></span><small>{new Date(n.created_at).toLocaleString()}</small>{!n.read_at&&<button onClick={()=>markRead(n.id)}>Mark read</button>}</div>):<p className="muted">No notifications yet. Registration and organizer updates can appear here when the notification workflow is enabled.</p>}</Panel><Panel><h3>Digital certificates</h3>{certificates.length?certificates.map(cert=><div className="advanced-row" key={cert.id}><span><Award/>{cert.title}<small>{new Date(cert.issued_at).toLocaleDateString()} · {cert.certificate_code}</small></span><button onClick={()=>downloadCertificate(cert,user)}>Certificate details</button></div>):<p className="muted">No certificates have been issued to this account yet.</p>}</Panel></>}
    {tab==='gallery'&&<><div className="advanced-grid">{gallery.length?gallery.map(g=><Panel key={g.id}>{g.photo_url&&<img className="eco-gallery-photo" src={g.photo_url} alt={g.title+' environmental campaign'}/>}<h3>{g.title}</h3><p>{g.description}</p><small>Approved community contribution</small></Panel>):<Panel><p>No approved campaign photographs have been published yet. Approved images will appear here when organizers review gallery submissions.</p></Panel>}</div><Panel><h3>Share a campaign photograph</h3><p>Upload an image from a cleanliness drive, plantation or restoration activity. Organizers review it before public display. Do not include private information or identifiable people without permission.</p><form className="advanced-form" onSubmit={submitGallery}><input name="title" required maxLength="100" placeholder="Photo title"/><textarea name="description" maxLength="1000" placeholder="Describe the activity and location (no private address)"/><label>Campaign photograph (JPG, PNG or WebP; max 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setGalleryPhoto(e.target.files?.[0]||null)}/></label><button className="eco-action" disabled={busy}>Submit for review</button></form></Panel></>}
    {tab==='tools'&&<CalculatorPanel/>}
    </div></div>
  </div>;
}


function downloadCertificate(cert,user){
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const participant=user?.user_metadata?.full_name||user?.email||'EcoHub participant';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="850" viewBox="0 0 1200 850"><rect width="1200" height="850" fill="#f6f7f1"/><rect x="35" y="35" width="1130" height="780" rx="18" fill="none" stroke="#47734a" stroke-width="5"/><text x="600" y="190" text-anchor="middle" font-family="Georgia" font-size="34" fill="#66865a">ECOHUB · CERTIFICATE OF PARTICIPATION</text><text x="600" y="330" text-anchor="middle" font-family="Georgia" font-size="54" fill="#234b31">'+esc(participant)+'</text><text x="600" y="420" text-anchor="middle" font-family="Arial" font-size="24" fill="#536b50">has participated in</text><text x="600" y="500" text-anchor="middle" font-family="Georgia" font-size="40" fill="#234b31">'+esc(cert.title)+'</text><text x="600" y="590" text-anchor="middle" font-family="Arial" font-size="20" fill="#536b50">Issued: '+esc(new Date(cert.issued_at).toLocaleDateString())+'</text><text x="600" y="690" text-anchor="middle" font-family="Arial" font-size="18" fill="#536b50">Certificate ID: '+esc(cert.certificate_code)+'</text></svg>';
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download='EcoHub-certificate-'+cert.certificate_code+'.svg';anchor.click();URL.revokeObjectURL(url);
}

function CalculatorPanel(){
  const [distance,setDistance]=useState('100');const [electricity,setElectricity]=useState('100');const [water,setWater]=useState('100');const [waste,setWaste]=useState('2');
  const km=Number(distance)||0,kwh=Number(electricity)||0,litres=Number(water)||0,kg=Number(waste)||0;
  const carbon=(km*0.12+kwh*0.7).toFixed(1);
  return <div className="advanced-grid">
    <section className="advanced-panel"><h3>Travel and electricity estimate</h3><p>Illustrative factors: 0.12 kg CO₂ per passenger-km and 0.70 kg CO₂ per kWh. Actual emissions vary by vehicle, occupancy and electricity mix.</p><label>Travel distance (passenger-km / month)<input type="number" min="0" value={distance} onChange={e=>setDistance(e.target.value)}/></label><label>Electricity (kWh / month)<input type="number" min="0" value={electricity} onChange={e=>setElectricity(e.target.value)}/></label><div className="calculator-result"><strong>{carbon} kg CO₂e</strong><span>Estimated monthly travel + electricity emissions</span></div></section>
    <section className="advanced-panel"><h3>Household resource snapshot</h3><p>Enter approximate monthly values. These are activity totals, not a verified environmental footprint.</p><label>Water use (litres / day)<input type="number" min="0" value={water} onChange={e=>setWater(e.target.value)}/></label><label>Waste generated (kg / week)<input type="number" min="0" value={waste} onChange={e=>setWaste(e.target.value)}/></label><div className="calculator-result"><strong>{(litres*30).toLocaleString()} L</strong><span>Estimated monthly water use</span><strong>{(kg*4.345).toFixed(1)} kg</strong><span>Estimated monthly waste</span></div></section>
    <p className="calculator-disclaimer">These simple educational estimates use the factors stated above. They are not a formal carbon audit and should not be treated as measured savings.</p>
  </div>;
}
