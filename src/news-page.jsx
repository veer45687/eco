import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Search, RefreshCw, Share2, Clock3, Newspaper, Leaf, Globe2, Cpu, GraduationCap, HeartPulse, Sprout, Zap, AlertCircle } from 'lucide-react';
import { supabase } from './lib/supabase';

const categories = ['All','Breaking','India','World','Science & Technology','Environment & Climate Change','Renewable Energy','Sustainability & Green Technology','Education & Research','Agriculture & Rural Development','Health & Society'];
const timeAgo = value => { const d = new Date(value); if (Number.isNaN(d.getTime())) return 'Date unavailable'; const m = Math.max(0,Math.floor((Date.now()-d.getTime())/60000)); return m<1?'Just now':m<60?m+'m ago':m<1440?Math.floor(m/60)+'h ago':Math.floor(m/1440)+'d ago'; };
const categoryIcon = value => value.includes('Environment')||value.includes('Sustainability')?Leaf:value.includes('Energy')?Zap:value.includes('Science')?Cpu:value.includes('Education')?GraduationCap:value.includes('Agriculture')?Sprout:value.includes('Health')?HeartPulse:value==='World'?Globe2:Newspaper;

export function NewsPage(){
 const [articles,setArticles]=useState([]),[category,setCategory]=useState('All'),[publisher,setPublisher]=useState('All publishers'),[query,setQuery]=useState('');
 const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('ecohub-news-saved')||'[]')}catch{return[]}});
 const [savedOnly,setSavedOnly]=useState(false),[visible,setVisible]=useState(12),[loading,setLoading]=useState(true),[error,setError]=useState(''),[updated,setUpdated]=useState(null);
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{if(!supabase)throw new Error('Supabase is not configured. Deploy the news-feed Edge Function to enable live headlines.');const {data,error}=await supabase.functions.invoke('news-feed');if(error)throw error;if(!Array.isArray(data?.articles))throw new Error(data?.error||'Unexpected response from the news service.');setArticles(data.articles);setUpdated(new Date());}catch(e){setError(e.message||'Could not load headlines.');}finally{setLoading(false)}},[]);
 useEffect(()=>{refresh();const timer=setInterval(refresh,300000);return()=>clearInterval(timer)},[refresh]);
 useEffect(()=>{try{localStorage.setItem('ecohub-news-saved',JSON.stringify(saved))}catch{}},[saved]);
 const publishers=useMemo(()=>['All publishers',...new Set(articles.map(a=>a.publisher).filter(Boolean))],[articles]);
 const filtered=useMemo(()=>articles.filter(a=>(category==='All'||(category==='Breaking'?a.breaking:a.category===category))&&(publisher==='All publishers'||a.publisher===publisher)&&((a.title+' '+a.summary+' '+a.publisher+' '+a.category).toLowerCase().includes(query.toLowerCase()))&&(!savedOnly||saved.includes(a.id))),[articles,category,publisher,query,savedOnly,saved]);
 const toggle=id=>setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);
 const share=async a=>{const data={title:a.title,text:a.publisher,url:a.url};if(navigator.share){try{await navigator.share(data)}catch{}}else if(navigator.clipboard)await navigator.clipboard.writeText(a.url)};
 const featured=filtered[0];
 const actions=a=><div className="news-card-actions"><a href={a.url} target="_blank" rel="noopener noreferrer">Read at source <ExternalLink size={14}/></a><button aria-label="Bookmark story" onClick={()=>toggle(a.id)}>{saved.includes(a.id)?<BookmarkCheck/>:<Bookmark/>}</button><button aria-label="Share story" onClick={()=>share(a)}><Share2/></button></div>;
 return <section className="news-page">
  <header className="news-masthead"><div className="news-kicker"><span/> ECOHUB NEWSROOM</div><div className="news-heading-row"><div><h1>Stay informed.<br/><em>Think sustainably.</em></h1><p>Stories shaping our world, our communities and the future of our planet.</p></div><div className="news-live-stamp"><span/> LIVE HEADLINES<small>Auto-refreshes every five minutes</small></div></div><div className="news-ticker"><strong>THE LATEST</strong><div>{articles.slice(0,5).map(a=>a.title).join('  ·  ')||'Trusted publisher headlines will appear here.'}</div></div></header>
  <div className="news-content"><div className="news-toolbar"><div className="news-search"><Search size={17}/><input aria-label="Search news" placeholder="Search headlines, topics or publishers…" value={query} onChange={e=>{setQuery(e.target.value);setVisible(12)}}/></div><select aria-label="Publisher filter" value={publisher} onChange={e=>setPublisher(e.target.value)}>{publishers.map(p=><option key={p}>{p}</option>)}</select><button className="news-action" onClick={()=>setSavedOnly(!savedOnly)}><Bookmark size={15}/>{savedOnly?'All stories':'Saved ('+saved.length+')'}</button><button className="news-action" onClick={refresh} disabled={loading}><RefreshCw size={15}/>Refresh</button></div>
   <div className="news-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>{setCategory(c);setVisible(12)}}>{c}</button>)}</div>
   {error&&<div className="news-error"><AlertCircle/><div><strong>Live headlines unavailable</strong><p>{error}</p></div><button onClick={refresh}>Try again</button></div>}
   {loading&&!articles.length&&<div className="news-empty">Connecting to trusted news feeds…</div>}
   {!loading&&!articles.length&&!error&&<div className="news-empty"><Newspaper/><h2>No headlines yet</h2><p>Live stories appear here after the news service is deployed.</p></div>}
   {featured&&!savedOnly&&<><div className="news-section-label"><span>EDITOR'S SELECTION</span><small>{updated?'Updated '+updated.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}):'Latest headlines'}</small></div><article className="news-feature"><div className="news-feature-art"><Leaf size={62}/><span>{featured.category}</span></div><div className="news-feature-copy"><div className="news-meta">{featured.publisher} · {timeAgo(featured.publishedAt)}</div><h2>{featured.title}</h2><p>{featured.summary}</p>{actions(featured)}</div></article></>}
   <div className="news-section-label news-list-heading"><span>{savedOnly?'YOUR BOOKMARKS':category==='All'?'LATEST STORIES':category.toUpperCase()}</span><small>{filtered.length} stories</small></div>
   {filtered.length?<div className="news-grid">{filtered.slice(savedOnly||!featured?0:1,visible).map(a=>{const Icon=categoryIcon(a.category||'');return <article className="news-card" key={a.id}><div className="news-card-art"><Icon size={32}/><span>{a.category}</span></div><div className="news-card-body"><div className="news-meta">{a.publisher} · <Clock3 size={12}/> {timeAgo(a.publishedAt)}</div><h3>{a.title}</h3><p>{a.summary}</p>{actions(a)}</div></article>})}</div>:!loading&&<div className="news-empty"><h2>{savedOnly?'No saved stories':'No matching stories'}</h2><p>Try another category or search term.</p></div>}
   {filtered.length>visible&&<button className="news-load-more" onClick={()=>setVisible(v=>v+12)}>Load more stories</button>}
   <p className="news-footnote"><Leaf size={16}/> Headlines and short summaries are provided for discovery. Full reporting remains on each publisher’s website.</p>
  </div>
 </section>;
}
