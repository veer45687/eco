import React,{useEffect,useMemo,useState} from 'react';
import {supabase} from './lib/supabase';
import {Users,MapPin,CalendarDays,Leaf,Activity,ClipboardList,Newspaper,Sparkles,LoaderCircle,RefreshCw,ExternalLink,ShieldCheck,ArrowRight,BookOpen} from 'lucide-react';

const modes=[
 {id:'match',title:'Volunteer Match',label:'FIND YOUR ROLE',icon:Users,desc:'Find published community activities that fit the interests and availability you choose.'},
 {id:'impact',title:'Impact Explainer',label:'UNDERSTAND VERIFIED DATA',icon:Activity,desc:'Understand verified drive figures without adding estimated or invented results.'},
 {id:'report',title:'Issue Report Assistant',label:'MAKE A CLEAR REPORT',icon:ClipboardList,desc:'Organise an environmental concern into a clear draft before you submit it.'},
 {id:'news',title:'News Briefing',label:'UNDERSTAND THE HEADLINES',icon:Newspaper,desc:'Get a short explanation of a selected news-feed excerpt with its publisher link.'}
];
const number=n=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(Number(n)||0);
export function CommunityIntelligence({user,setNotice}){
 const [active,setActive]=useState('match'),[busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState('');
 const [interests,setInterests]=useState(['Waste management','Recycling']),[skills,setSkills]=useState(''),[availability,setAvailability]=useState('Weekends'),[area,setArea]=useState('');
 const [programs,setPrograms]=useState([]),[events,setEvents]=useState([]),[impact,setImpact]=useState([]),[news,setNews]=useState([]),[selectedNews,setSelectedNews]=useState('');
 const [report,setReport]=useState({category:'Waste management',title:'',description:'',area:''});
 const [loading,setLoading]=useState(false);
 const mode=modes.find(x=>x.id===active)||modes[0],ModeIcon=mode.icon;
 const candidates=useMemo(()=>{const rows=[...events,...programs];return rows.filter((x,i)=>rows.findIndex(y=>y.id===x.id)===i).slice(0,30);},[events,programs]);
 const chosenArticle=news.find(x=>x.id===selectedNews);
 const totals=useMemo(()=>impact.reduce((a,r)=>({drives:a.drives+1,people:a.people+(Number(r.people_reached)||0),waste:a.waste+(Number(r.waste_collected_kg)||0),trees:a.trees+(Number(r.trees_planted)||0),water:a.water+(Number(r.water_saved_litres)||0)}),{drives:0,people:0,waste:0,trees:0,water:0}),[impact]);
 async function loadSources(){
  if(!supabase){setError('Supabase is not connected in this environment.');return;}
  setLoading(true);setError('');
  const [p,e,i,n]=await Promise.all([
   supabase.from('programs').select('id,title,category,description,venue').eq('published',true).order('created_at',{ascending:false}).limit(30),
   supabase.from('events').select('id,title,description,venue,event_date,programs(title,category)').eq('published',true).gte('event_date',new Date().toISOString()).order('event_date').limit(30),
   supabase.from('drive_impact_records').select('id,drive_name,category,area,event_date,people_reached,waste_collected_kg,trees_planted,water_saved_litres').eq('verified',true).order('event_date',{ascending:false}).limit(500),
   supabase.functions.invoke('news-feed')
  ]);
  if(!p.error)setPrograms(p.data||[]);else setError('Published programs could not be loaded: '+p.error.message);
  if(!e.error)setEvents(e.data||[]);else setError('Published events could not be loaded: '+e.error.message);
  if(!i.error)setImpact(i.data||[]);else if(!String(i.error.message||'').includes('drive_impact_records'))setError('Verified impact records could not be loaded: '+i.error.message);
  if(!n.error&&Array.isArray(n.data?.articles))setNews(n.data.articles);
  setLoading(false);
 }
 useEffect(()=>{loadSources();},[]);
 function clearResult(){setResult('');setError('');}
 async function run(tool,inputs){
  clearResult();
  if(!user){setError('Please sign in to use Community Intelligence.');return;}
  if(!supabase){setError('Supabase is not connected.');return;}
  setBusy(true);
  const {data,error:invokeError}=await supabase.functions.invoke('eco-ai',{body:{action:'phase4_tool',tool,inputs}});
  setBusy(false);
  if(invokeError||data?.error){setError(data?.error||invokeError?.message||'EcoAI is temporarily unavailable.');return;}
  setResult(data.reply||'No suggestion was returned.');setNotice?.(mode.title+' generated. Review the result before acting.');
 }
 const interestOptions=['Waste management','Recycling','Renewable energy','Water conservation','Food waste','Tree plantation','Cleanliness drives','Environmental education'];
 return <section className="page-shell community-intel-page">
  <div className="page-hero"><div className="eyebrow">ECOAI · PHASE 4</div><h1>From community insight to <em>community action.</em></h1><p>Connect volunteer interests with published activities, understand verified progress, prepare clearer reports and explore the context behind environmental headlines.</p></div>
  <div className="page-content">
   <div className="community-intel-banner"><span><Sparkles size={24}/></span><div><strong>Community Action Intelligence</strong><p>AI supports decisions; people and authorised organisers remain in control.</p></div><button className="eco-intel-refresh" onClick={loadSources} disabled={loading}><RefreshCw size={15}/> Refresh sources</button></div>
   <div className="community-intel-tabs">{modes.map(item=>{const Icon=item.icon;return <button key={item.id} className={active===item.id?'selected':''} onClick={()=>{setActive(item.id);clearResult();}} aria-pressed={active===item.id}><Icon size={19}/><span>{item.title}</span></button>;})}</div>
   <section className="community-intel-workspace">
    <header className="community-intel-heading"><span className="eco-tool-icon"><ModeIcon size={22}/></span><div><small>{mode.label}</small><h2>{mode.title}</h2><p>{mode.desc}</p></div></header>
    {active==='match'&&<div className="eco-intel-form">
      <label>Your interests <span className="eco-intel-checks">{interestOptions.map(x=><label key={x}><input type="checkbox" checked={interests.includes(x)} onChange={e=>setInterests(v=>e.target.checked?[...v,x]:v.filter(y=>y!==x))}/>{x}</label>)}</span></label>
      <label>Skills or experience <input value={skills} maxLength={220} onChange={e=>setSkills(e.target.value)} placeholder="e.g. communication, design, organising, research"/></label>
      <div className="eco-intel-two"><label>Availability <select value={availability} onChange={e=>setAvailability(e.target.value)}><option>Weekdays</option><option>Weekends</option><option>Evenings</option><option>Flexible</option><option>School or college holidays</option></select></label><label>City or area (optional) <input value={area} maxLength={100} onChange={e=>setArea(e.target.value)} placeholder="City or locality only"/></label></div>
      <p className="eco-intel-note">Only currently published programs and upcoming published events are considered. Your choices are used for this request and are not saved by this tool.</p>
      <button className="btn btn-primary" disabled={busy||!interests.length||!candidates.length} onClick={()=>run('volunteer_match',{interests,skills,availability,area,candidates:candidates.map(x=>({id:x.id,title:x.title,category:x.category||x.programs?.category||'',description:x.description,venue:x.venue,event_date:x.event_date||null}))})}>{busy?<LoaderCircle size={16}/>:'Find matching opportunities'} <ArrowRight size={16}/></button>
      {!loading&&!candidates.length&&<p className="eco-intel-note">No published programs or upcoming events are available to match right now.</p>}
    </div>}
    {active==='impact'&&<div className="eco-intel-impact">
      <div className="eco-intel-metrics"><div><strong>{number(totals.drives)}</strong><small>Verified drives</small></div><div><strong>{number(totals.people)}</strong><small>People reached</small></div><div><strong>{number(totals.waste)} kg</strong><small>Waste collected</small></div><div><strong>{number(totals.trees)}</strong><small>Trees planted</small></div><div><strong>{number(totals.water)} L</strong><small>Water saved</small></div></div>
      <p className="eco-intel-note"><ShieldCheck size={15}/> Figures are calculated only from records marked verified in the existing drive impact table. They may differ from other dashboard metrics.</p>
      <button className="btn btn-primary" disabled={busy||loading||!impact.length} onClick={()=>run('impact_explain',{metrics:totals,records:impact.length})}>{busy?<LoaderCircle size={16}/>:'Explain these verified figures'} <ArrowRight size={16}/></button>
      {!loading&&!impact.length&&<p className="eco-intel-note">No verified drive records are available yet. The tool will not generate replacement figures.</p>}
    </div>}
    {active==='report'&&<div className="eco-intel-form">
      <label>Issue category <select value={report.category} onChange={e=>setReport({...report,category:e.target.value})}>{['Cleanliness drive','Waste management','Recycling','Tree plantation','Water conservation','Renewable energy','Food waste reduction','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Short title <input value={report.title} maxLength={120} onChange={e=>setReport({...report,title:e.target.value})} placeholder="Describe the concern in a few words"/></label>
      <label>What did you observe? <textarea rows="4" maxLength={1200} value={report.description} onChange={e=>setReport({...report,description:e.target.value})} placeholder="Describe only what you personally observed. Avoid names or personal contact details."/></label>
      <label>Area (optional) <input value={report.area} maxLength={100} onChange={e=>setReport({...report,area:e.target.value})} placeholder="Neighbourhood or public area; no home address"/></label>
      <p className="eco-intel-note">This assistant prepares a draft only. It does not submit reports, investigate people or determine responsibility. Ask a responsible adult or relevant authority to handle hazards.</p>
      <button className="btn btn-primary" disabled={busy||!report.title.trim()||!report.description.trim()} onClick={()=>run('report_assist',report)}>{busy?<LoaderCircle size={16}/>:'Improve my report draft'} <ArrowRight size={16}/></button>
    </div>}
    {active==='news'&&<div className="eco-intel-form">
      <label>Select a live headline <select value={selectedNews} onChange={e=>{setSelectedNews(e.target.value);clearResult();}}><option value="">Choose a story</option>{news.map(a=><option key={a.id} value={a.id}>{a.publisher}: {a.title.slice(0,110)}</option>)}</select></label>
      {chosenArticle&&<article className="eco-intel-article"><small>{chosenArticle.publisher} · {new Date(chosenArticle.publishedAt).toLocaleDateString()}</small><h3>{chosenArticle.title}</h3><p>{chosenArticle.summary}</p><a href={chosenArticle.url} target="_blank" rel="noopener noreferrer">Read original report <ExternalLink size={14}/></a></article>}
      <p className="eco-intel-note">Briefings are based on the short news-feed excerpt shown above, not the full article. Open the publisher's page for complete reporting.</p>
      <button className="btn btn-primary" disabled={busy||!chosenArticle} onClick={()=>run('news_brief',{title:chosenArticle?.title,summary:chosenArticle?.summary,publisher:chosenArticle?.publisher})}>{busy?<LoaderCircle size={16}/>:'Create news briefing'} <ArrowRight size={16}/></button>
      {!loading&&!news.length&&<p className="eco-intel-note">The live news feed is unavailable. Try refreshing the sources.</p>}
    </div>}
    {error&&<p className="ecoai-error" role="alert">{error}</p>}
    {result&&<article className="eco-intel-result"><div><strong><Sparkles size={16}/> EcoAI · review before using</strong><button onClick={clearResult}>Clear</button></div><p>{result}</p></article>}
   </section>
   <p className="eco-tools-disclaimer">AI suggestions can be incomplete. Volunteer recommendations are limited to public listings; confirm eligibility, permissions and event details with organisers. Never share sensitive personal details. Report drafts are not submitted automatically. News briefings are summaries of excerpts and retain the publisher's original link.</p>
  </div>
 </section>;
}
