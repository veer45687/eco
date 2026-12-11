import React, { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, BriefcaseBusiness, FileText, Lightbulb, Newspaper, RefreshCw, Sparkles, Users } from 'lucide-react';
import { supabase } from './lib/supabase';

const tools = [
  { id:'volunteer_match', title:'Volunteer Match', description:'Find published opportunities that fit the interests, skills and availability you have already shared.', icon:Users },
  { id:'impact_explain', title:'Impact Explainer', description:'Understand the verified community impact figures shown on EcoHub.', icon:Activity },
  { id:'report_assist', title:'Issue Report Assistant', description:'Turn your notes into a clear, neutral draft before you submit a report.', icon:FileText },
  { id:'news_brief', title:'News Briefing', description:'Get a concise AI briefing of a selected EcoHub newsroom story.', icon:Newspaper }
];

export function ActionIntelligence({ user, setNotice=()=>{} }) {
  const [active,setActive]=useState('volunteer_match');
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState('');
  const [error,setError]=useState('');
  const [articles,setArticles]=useState([]);
  const [newsLoading,setNewsLoading]=useState(false);
  const [report,setReport]=useState({title:'',description:'',category:'',area:''});
  const [selectedArticle,setSelectedArticle]=useState(null);

  useEffect(()=>{let alive=true;(async()=>{if(!supabase)return;setNewsLoading(true);const {data,error}=await supabase.functions.invoke('news-feed');if(alive&&!error&&Array.isArray(data?.articles))setArticles(data.articles.slice(0,18));if(alive)setNewsLoading(false);})();return()=>{alive=false};},[]);

  async function run(tool,inputs={}) {
    if(!user){setNotice('Sign in to use EcoHub Action Intelligence.');return;}
    if(!supabase){setError('Supabase is not configured in this build.');return;}
    setBusy(true);setError('');setResult('');
    try {
      const {data,error}=await supabase.functions.invoke('eco-ai',{body:{action:'phase4_tool',tool,inputs}});
      if(error)throw error;
      if(data?.error)throw new Error(data.error);
      setResult(data?.reply||'EcoAI returned an empty response.');
    } catch(e) { setError(e.message||'EcoAI is temporarily unavailable.'); }
    finally { setBusy(false); }
  }

  function brief(article) {
    setSelectedArticle(article);setActive('news_brief');
    run('news_brief',{title:article.title,summary:article.summary,publisher:article.publisher,url:article.url});
  }

  const activeTool=tools.find(item=>item.id===active);
  return <section className="action-intelligence-page">
    <header className="action-intelligence-hero">
      <div className="action-intelligence-kicker"><Sparkles size={15}/> ECOHUB · PHASE 4</div>
      <h1>Turn insight into<br/><em>real-world action.</em></h1>
      <p>AI tools grounded in published opportunities, verified impact records, your own report draft and newsroom stories.</p>
      <div className="action-intelligence-trust">AI suggestions are advisory. People and authorized organizers remain in control.</div>
    </header>
    <div className="action-intelligence-layout">
      <aside className="action-intelligence-nav" aria-label="Action intelligence tools">
        {tools.map(item=>{const Icon=item.icon;return <button key={item.id} className={active===item.id?'active':''} onClick={()=>{setActive(item.id);setResult('');setError('');}}><Icon size={18}/><span><strong>{item.title}</strong><small>{item.description}</small></span></button>;})}
      </aside>
      <section className="action-intelligence-workspace">
        <div className="action-intelligence-heading"><div><span className="eyebrow">ECOAI WORKSPACE</span><h2>{activeTool?.title}</h2><p>{activeTool?.description}</p></div><span className="action-ai-mark"><Sparkles size={18}/></span></div>
        {active==='volunteer_match'&&<div className="action-tool-panel"><p>EcoAI checks your latest volunteer application preferences against upcoming published events. Update your interests, skills and availability in your volunteer profile for better suggestions.</p><button className="btn btn-primary" disabled={busy} onClick={()=>run('volunteer_match')}><Users size={16}/>{busy?'Finding matches…':'Find my matches'}</button></div>}
        {active==='impact_explain'&&<div className="action-tool-panel"><p>This tool uses verified drive records only. Pending or unverified submissions are excluded, and AI will explain what the figures can and cannot establish.</p><button className="btn btn-primary" disabled={busy} onClick={()=>run('impact_explain')}><Activity size={16}/>{busy?'Explaining impact…':'Explain verified impact'}</button></div>}
        {active==='report_assist'&&<div className="action-tool-panel"><p>Describe only what you observed. Do not include personal contact details, exact home addresses or accusations. EcoAI creates a draft; it does not submit your report.</p><div className="action-report-fields"><input value={report.title} onChange={e=>setReport(v=>({...v,title:e.target.value}))} placeholder="Short title (optional)"/><select value={report.category} onChange={e=>setReport(v=>({...v,category:e.target.value}))}><option value="">Choose a category (optional)</option><option>Waste dumping</option><option>Water leakage or waste</option><option>Air or noise concern</option><option>Damaged green space</option><option>Public cleanliness</option><option>Other</option></select><input value={report.area} onChange={e=>setReport(v=>({...v,area:e.target.value}))} placeholder="General public area (optional)"/><textarea value={report.description} onChange={e=>setReport(v=>({...v,description:e.target.value}))} rows="5" placeholder="What did you observe? Include approximate time if useful." /></div><button className="btn btn-primary" disabled={busy||(!report.title.trim()&&!report.description.trim())} onClick={()=>run('report_assist',report)}><FileText size={16}/>{busy?'Preparing draft…':'Prepare report draft'}</button></div>}
        {active==='news_brief'&&<div className="action-tool-panel"><p>Select a story from the live EcoHub newsroom. The briefing uses the headline and publisher-provided summary available in the feed, not the full linked article.</p>{newsLoading?<p className="action-muted">Loading newsroom stories…</p>:articles.length?<div className="action-news-list">{articles.map((article,index)=><article key={article.id||article.url||index}><div><small>{article.publisher||'Publisher'} · {article.category||'News'}</small><strong>{article.title}</strong><p>{article.summary}</p><a href={article.url} target="_blank" rel="noreferrer">Open publisher story <ArrowUpRight size={13}/></a></div><button className="btn btn-outline" disabled={busy} onClick={()=>brief(article)}>Brief this story</button></article>)}</div>:<p className="action-muted">No newsroom stories are available. Check that the news-feed Edge Function is deployed.</p>}</div>}
        {busy&&<div className="action-result action-loading" role="status"><span className="action-spinner"/> EcoAI is preparing your response…</div>}
        {error&&<div className="action-result action-error" role="alert">{error}</div>}
        {result&&!busy&&<div className="action-result"><div className="action-result-title"><Lightbulb size={17}/> ECOAI RESPONSE</div><div className="action-result-copy">{result}</div>{active==='news_brief'&&selectedArticle?.url&&<a className="action-source-link" href={selectedArticle.url} target="_blank" rel="noreferrer">Read the original report <ArrowUpRight size={14}/></a>}</div>}
        <p className="action-intelligence-footnote">AI output can be incomplete or mistaken. Verify details with the original publisher, relevant authority or authorized EcoHub organizer.</p>
      </section>
    </div>
  </section>;
}
