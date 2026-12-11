import React, { useEffect, useState } from 'react';
import { BookOpen, CalendarClock, Mic, MicOff, ShieldCheck, Sparkles, Volume2, VolumeX, Users, Accessibility, ClipboardList } from 'lucide-react';
import { supabase } from './lib/supabase';

export function OrganizerStudio({ user, isAdmin=false, setNotice=()=>{} }) {
  const [active,setActive]=useState(isAdmin?'organizer_copilot':'drive_planner');
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState('');
  const [sources,setSources]=useState([]);
  const [largeText,setLargeText]=useState(false),[highContrast,setHighContrast]=useState(false);
  const [listening,setListening]=useState(false),[voiceSupported,setVoiceSupported]=useState(false);
  const [organizerFocus,setOrganizerFocus]=useState('Summarize current activity and identify practical follow-up priorities.');
  const [planner,setPlanner]=useState({focus:'Community cleanliness awareness',audience:'Students and local volunteers',duration:'2 hours',scale:'Small community'});
  const [question,setQuestion]=useState('');

  useEffect(()=>{setVoiceSupported(Boolean(window.SpeechRecognition||window.webkitSpeechRecognition));return()=>{if(window.speechSynthesis)window.speechSynthesis.cancel();};},[]);

  async function run(tool,inputs={}) {
    if(!user){setError('Sign in to use EcoHub Field Studio.');return;}
    if(!supabase){setError('Supabase is not configured in this build.');return;}
    setBusy(true);setError('');setResult('');setSources([]);
    try{
      const {data,error}=await supabase.functions.invoke('eco-ai',{body:{action:'phase5_tool',tool,inputs}});
      if(error)throw error;
      if(data?.error)throw new Error(data.error);
      setResult(data?.reply||'EcoAI did not return a response.');
      setSources(Array.isArray(data?.sources)?data.sources:[]);
      setNotice('EcoAI draft generated. Review it before using it.');
    }catch(e){setError(e.message||'EcoAI is temporarily unavailable.');}
    finally{setBusy(false);}
  }

  function startVoice(target,setter) {
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){setError('Voice input is not supported in this browser. You can type instead.');return;}
    const recognition=new SpeechRecognition();
    recognition.lang='en-IN';recognition.interimResults=false;recognition.maxAlternatives=1;
    recognition.onresult=event=>{const transcript=event.results?.[0]?.[0]?.transcript||'';setter(value=>value?value+' '+transcript:transcript);setListening(false);};
    recognition.onerror=()=>{setListening(false);setError('Voice input could not be captured. Please type your request instead.');};
    recognition.onend=()=>setListening(false);
    try{setError('');setListening(true);recognition.start();}catch{setListening(false);setError('Voice input could not start.');}
  }

  function readAloud() {
    if(!result||!window.speechSynthesis)return;
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(result.slice(0,4500));
    utterance.lang='en-IN';utterance.rate=0.96;
    window.speechSynthesis.speak(utterance);
  }
  function stopReading(){window.speechSynthesis?.cancel();}

  const tabs=[
    ...(isAdmin?[{id:'organizer_copilot',title:'Organizer Copilot',desc:'Aggregate operational snapshots for authorized organizers.',icon:ShieldCheck}]:[]),
    {id:'drive_planner',title:'Drive Planner',desc:'Draft safe schedules, roles and checklists for community activities.',icon:CalendarClock},
    {id:'local_knowledge',title:'Local Knowledge',desc:'Ask questions using approved, published EcoHub learning resources.',icon:BookOpen},
    {id:'accessibility',title:'Voice & Accessibility',desc:'Use speech input, read-aloud responses and easier-to-read display settings.',icon:Accessibility}
  ];
  const activeTab=tabs.find(tab=>tab.id===active)||tabs[0];
  return <section className={'organizer-studio page-shell'+(largeText?' studio-large-text':'')+(highContrast?' studio-high-contrast':'')}>
    <header className="studio-hero"><div className="studio-kicker"><Sparkles size={15}/> ECOHUB · PHASE 5</div><h1>Plan better.<br/><em>Act together.</em></h1><p>Practical AI support for organizers, community planners and learners — grounded in EcoHub's approved information.</p><div className="studio-trust">Suggestions and plans are drafts. Human review and organizer approval remain essential.</div></header>
    <div className="studio-layout">
      <aside className="studio-tabs" aria-label="Field Studio tools">{tabs.map(tab=>{const Icon=tab.icon;return <button key={tab.id} className={active===tab.id?'active':''} onClick={()=>{setActive(tab.id);setError('');setResult('');setSources([]);}}><Icon size={19}/><span><strong>{tab.title}</strong><small>{tab.desc}</small></span></button>;})}</aside>
      <section className="studio-workspace">
        <header className="studio-heading"><div><span className="eyebrow">ECOAI FIELD STUDIO</span><h2>{activeTab?.title}</h2><p>{activeTab?.desc}</p></div><span className="studio-heading-icon"><Sparkles size={20}/></span></header>
        {active==='organizer_copilot'&&isAdmin&&<div className="studio-panel"><div className="studio-info"><ShieldCheck size={18}/> Restricted to accounts with the organizer or admin role. Only aggregate counts are sent to AI — no member names, emails or phone numbers.</div><label>What should the briefing focus on?<textarea rows="4" value={organizerFocus} onChange={e=>setOrganizerFocus(e.target.value)} placeholder="e.g. Summarize upcoming events, registrations and volunteer application workload."/></label><button className="btn btn-primary" disabled={busy} onClick={()=>run('organizer_copilot',{focus:organizerFocus})}>{busy?'Preparing briefing…':'Generate organizer briefing'}</button></div>}
        {active==='drive_planner'&&<div className="studio-panel"><p>Build a draft plan for a community activity. No event is created, scheduled or published by this tool.</p><label>Activity focus<input value={planner.focus} onChange={e=>setPlanner(v=>({...v,focus:e.target.value}))}/></label><label>Audience<input value={planner.audience} onChange={e=>setPlanner(v=>({...v,audience:e.target.value}))}/></label><div className="studio-form-row"><label>Duration<select value={planner.duration} onChange={e=>setPlanner(v=>({...v,duration:e.target.value}))}><option>1 hour</option><option>2 hours</option><option>3 hours</option><option>Half day</option></select></label><label>Scale<select value={planner.scale} onChange={e=>setPlanner(v=>({...v,scale:e.target.value}))}><option>Small community</option><option>School group</option><option>College group</option><option>Large organized event</option></select></label></div><button className="btn btn-primary" disabled={busy||!planner.focus.trim()} onClick={()=>run('drive_planner',planner)}><ClipboardList size={16}/>{busy?'Building plan…':'Create draft drive plan'}</button></div>}
        {active==='local_knowledge'&&<div className="studio-panel"><p>Answers are grounded in published learning resources added by authorized EcoHub organizers. If the library has no relevant source, EcoAI will say so rather than invent local guidance.</p><label>Your question<textarea rows="4" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask about an environmental topic, approved program guidance or a published local resource."/></label><div className="studio-button-row"><button className="btn btn-primary" disabled={busy||!question.trim()} onClick={()=>run('local_knowledge',{question})}><BookOpen size={16}/>{busy?'Searching resources…':'Ask approved resources'}</button>{voiceSupported&&<button className="btn btn-outline" type="button" onClick={()=>startVoice('question',setQuestion)}><Mic size={15}/> Speak question</button>}</div></div>}
        {active==='accessibility'&&<div className="studio-panel"><p>These controls change the display and use speech features supported by your browser. Voice processing happens through your browser's speech interface; you can always type instead.</p><label className="studio-toggle"><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/> Larger text</label><label className="studio-toggle"><input type="checkbox" checked={highContrast} onChange={e=>setHighContrast(e.target.checked)}/> Higher contrast</label><div className="studio-info">Voice input support: {voiceSupported?'Available in this browser.':'Not detected in this browser.'} Speech output support: {Boolean(window.speechSynthesis)?'Available.':'Not detected.'}</div><div className="studio-button-row"><button className="btn btn-outline" onClick={()=>startVoice('question',setQuestion)} disabled={!voiceSupported}><Mic size={15}/> Test voice input</button><button className="btn btn-outline" onClick={()=>window.speechSynthesis?.speak(new SpeechSynthesisUtterance('Welcome to EcoHub Field Studio. You can use the keyboard, voice input or read aloud controls.'))}><Volume2 size={15}/> Test read aloud</button><button className="btn btn-outline" onClick={stopReading}><VolumeX size={15}/> Stop audio</button></div><label>Voice test text<textarea rows="3" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Type a sentence to test voice input or read aloud."/></label></div>}
        {listening&&<div className="studio-status" role="status"><span className="studio-pulse"/> Listening… speak clearly, or stop by ending the browser prompt.</div>}
        {busy&&<div className="studio-status" role="status">EcoAI is preparing your response…</div>}
        {error&&<div className="studio-error" role="alert">{error}</div>}
        {result&&!busy&&<div className="studio-result"><div className="studio-result-top"><strong><Sparkles size={16}/> ECOAI RESPONSE · DRAFT</strong><div><button className="btn btn-outline" onClick={readAloud}><Volume2 size={14}/> Read aloud</button><button className="btn btn-outline" onClick={stopReading}><VolumeX size={14}/> Stop</button></div></div><div className="studio-result-copy">{result}</div>{sources.length>0&&<div className="studio-sources"><strong>Approved source material</strong>{sources.map((source,index)=><div key={source.title+index}><span>{source.title}</span>{source.url&&<a href={source.url} target="_blank" rel="noreferrer">Open source</a>}</div>)}</div>}</div>}
        <p className="studio-footnote">Check facts, permissions, safety arrangements and source dates with the relevant organizer or authority before acting.</p>
      </section>
    </div>
  </section>;
}
