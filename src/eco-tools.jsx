import React,{useState} from 'react';
import {Bot,Camera,Leaf,Droplets,Sun,Utensils,Recycle,Lightbulb,BookOpen,Sparkles,Send,LoaderCircle,RefreshCw,ImagePlus,ClipboardList} from 'lucide-react';
import {supabase} from './lib/supabase';

const tools=[
 {id:'ecoscan',title:'EcoScan',tag:'IMAGE GUIDE',description:'Get educational guidance about a common waste item from a photo.',icon:Camera},
 {id:'habit',title:'Green Habit Coach',tag:'WEEKLY IDEAS',description:'Build a realistic plan for water, energy and food-waste awareness.',icon:Leaf},
 {id:'campaign',title:'Campaign Creator',tag:'COMMUNITY ACTION',description:'Draft campaign messages, volunteer calls and event checklists.',icon:ClipboardList},
 {id:'tutor',title:'EcoLearning Tutor',tag:'LEARN & EXPLORE',description:'Understand environmental topics through explanations and mini-quizzes.',icon:BookOpen},
 {id:'reuse',title:'Reuse Idea Generator',tag:'CIRCULAR THINKING',description:'Explore practical reuse, repair and responsible recycling ideas.',icon:Recycle}
];
const initial={item:'',goal:'',days:'7',focus:'Water, energy and reducing food waste',audience:'School or community group',topic:'Waste segregation and recycling',level:'Beginner',question:'',object:'A clean glass jar'};
const prompts={
 habit:v=>'Create a realistic '+v.days+'-day green habit plan. Focus: '+v.focus+'. Goal: '+v.goal+'. Keep it flexible, low-cost and suitable for a student. Include small daily actions, a simple reflection and safe reminders. Do not make health claims or demand purchases.',
 campaign:v=>'Draft a community environmental campaign for: '+v.topic+'. Audience: '+v.audience+'. Include a clear title, purpose, short announcement, volunteer invitation, simple event checklist, accessibility and permission reminders. Make it a draft for human review; do not invent dates, venues, partners or approvals.',
 tutor:v=>'Teach this environmental topic: '+v.topic+'. Learner level: '+v.level+'. Explain it clearly, give a familiar example, list key terms, then create 3 short quiz questions with answers hidden under a separate answer key. Distinguish established facts from uncertainty.',
 reuse:v=>'Suggest safe and practical reuse, repair or responsible recycling ideas for: '+v.object+'. Include 5 ideas ranked by simplicity, materials normally available, and when an item should instead go to an appropriate collection service. Do not suggest electrical repairs, handling chemicals, hazardous waste or unsafe food reuse.'
};
export function EcoTools({user,setNotice}){
 const [active,setActive]=useState('ecoscan'),[values,setValues]=useState(initial),[photo,setPhoto]=useState(null),[photoName,setPhotoName]=useState(''),[result,setResult]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const selected=tools.find(t=>t.id===active)||tools[0];const SelectedIcon=selected.icon;
 function change(key,value){setValues(v=>({...v,[key]:value}));}
 async function selectPhoto(file){
  setError('');setResult('');
  if(!file)return;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)){setError('Please choose a JPG, PNG or WebP image.');return;}
  if(file.size>1200*1024){setError('Please choose an image under 1.2 MB.');return;}
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('The image could not be read.'));reader.readAsDataURL(file);}).catch(e=>{setError(e.message);return null;});
  if(data){setPhoto(data);setPhotoName(file.name);}
 }
 async function run(e){
  e.preventDefault();setError('');setResult('');
  if(!user){setError('Please sign in to use EcoAI tools.');return;}
  if(!supabase){setError('EcoHub AI is not connected to Supabase yet.');return;}
  if(active==='ecoscan'&&!photo){setError('Add a photo of the item first.');return;}
  setBusy(true);
  const body={action:'everyday_tool',tool:active,inputs:values};
  if(active==='ecoscan'&&photo){const [meta,data]=photo.split(',');body.image={mimeType:meta.match(/data:(.*?);base64/)?.[1]||'image/jpeg',data};}
  const {data,error:invokeError}=await supabase.functions.invoke('eco-ai',{body});
  setBusy(false);
  if(invokeError||data?.error){setError(data?.error||invokeError?.message||'EcoAI is temporarily unavailable.');return;}
  setResult(data.reply||'No result was returned.');setNotice?.(selected.title+' completed. Review the AI-generated suggestions.');
 }
 function reset(){setResult('');setError('');setPhoto(null);setPhotoName('');}
 return <section className="page-shell eco-tools-page">
  <div className="page-hero"><div className="eyebrow">ECOAI · EVERYDAY SUSTAINABILITY</div><h1>Turn green ideas into <em>everyday action.</em></h1><p>Five practical AI tools for learning, planning and making more thoughtful environmental choices.</p></div>
  <div className="page-content">
   <div className="eco-tools-intro"><div className="eco-tools-orb"><Bot size={30}/><Sparkles size={15}/></div><div><span className="eyebrow">YOUR SUSTAINABILITY WORKSPACE</span><h2>What would you like to work on?</h2><p>Choose a tool, add a little context and let EcoAI prepare a starting point you can review.</p></div></div>
   <div className="eco-tools-grid">{tools.map(tool=>{const Icon=tool.icon;return <button type="button" key={tool.id} className={'eco-tool-card'+(active===tool.id?' active':'')} onClick={()=>{setActive(tool.id);reset();}} aria-pressed={active===tool.id}><span className="eco-tool-icon"><Icon size={21}/></span><small>{tool.tag}</small><strong>{tool.title}</strong><span>{tool.description}</span><i>Open tool ↗</i></button>;})}</div>
   <section className="eco-tool-workspace"><div className="eco-tool-heading"><span className="eco-tool-icon"><SelectedIcon size={22}/></span><div><span className="eyebrow">{selected.tag}</span><h2>{selected.title}</h2><p>{selected.description}</p></div></div>
    <form className="eco-tool-form" onSubmit={run}>
     {active==='ecoscan'&&<><label className="eco-field">Photo of an everyday item<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>selectPhoto(e.target.files?.[0])}/></label><div className="eco-upload-note"><ImagePlus size={18}/><span>{photoName||'Choose a JPG, PNG or WebP image (maximum 1.2 MB). Avoid people, addresses or personal documents.'}</span></div>{photo&&<img className="eco-scan-preview" src={photo} alt="Selected item for EcoScan"/>}<label className="eco-field">Anything else about the item? <input value={values.item} maxLength={160} onChange={e=>change('item',e.target.value)} placeholder="Optional: material or where you found it"/></label><p className="eco-field-hint">EcoScan provides an estimate, not an official waste classification. Follow your local collection guidance.</p></>}
     {active==='habit'&&<><label className="eco-field">What would you like to focus on?<select value={values.focus} onChange={e=>change('focus',e.target.value)}><option>Water, energy and reducing food waste</option><option>Saving water</option><option>Using energy thoughtfully</option><option>Reducing food waste</option><option>Reuse and recycling</option><option>Nature and biodiversity awareness</option></select></label><label className="eco-field">Plan length<select value={values.days} onChange={e=>change('days',e.target.value)}><option value="7">7 days</option><option value="14">14 days</option></select></label><label className="eco-field">Your goal (optional)<input value={values.goal} maxLength={180} onChange={e=>change('goal',e.target.value)} placeholder="e.g. learn simple ways to save water"/></label></>}
     {active==='campaign'&&<><label className="eco-field">Campaign topic<input required value={values.topic} maxLength={160} onChange={e=>change('topic',e.target.value)}/></label><label className="eco-field">Who is it for?<select value={values.audience} onChange={e=>change('audience',e.target.value)}><option>School or community group</option><option>College volunteers</option><option>Neighbourhood residents</option><option>NGO or environmental organization</option></select></label></>}
     {active==='tutor'&&<><label className="eco-field">What would you like to learn?<input required value={values.topic} maxLength={180} onChange={e=>change('topic',e.target.value)}/></label><label className="eco-field">Learning level<select value={values.level} onChange={e=>change('level',e.target.value)}><option>Beginner</option><option>School level</option><option>Intermediate</option><option>Advanced</option></select></label></>}
     {active==='reuse'&&<><label className="eco-field">What item do you have?<input required value={values.object} maxLength={180} onChange={e=>change('object',e.target.value)} placeholder="e.g. clean glass jar, cardboard box"/></label><p className="eco-field-hint">Only consider clean, ordinary household items. Do not handle unknown, sharp, chemical, electrical or hazardous materials.</p></>}
     <button className="btn btn-primary eco-tool-submit" type="submit" disabled={busy}>{busy?<><LoaderCircle size={17}/> EcoAI is preparing…</>:<>Generate with EcoAI <Sparkles size={17}/></>}</button>
    </form>
    {error&&<p className="ecoai-error" role="alert">{error}</p>}
    {result&&<article className="eco-tool-result"><div className="eco-tool-result-head"><strong><Sparkles size={16}/> EcoAI suggestion · review before using</strong><button type="button" onClick={reset} aria-label="Clear result"><RefreshCw size={15}/> New request</button></div><div className="eco-tool-result-copy">{result}</div></article>}
   </section>
   <p className="eco-tools-disclaimer">EcoAI provides educational ideas and draft content, not official local disposal rules, professional advice or verified environmental results. AI can make mistakes. Do not upload personal information. Check important decisions with trusted local sources and responsible organizers. AI requests use the project's existing daily free-use allowance.</p>
  </div>
 </section>;
}
