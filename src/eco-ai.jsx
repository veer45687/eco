import React,{useState} from 'react';
import {Bot,Send,Sparkles,LoaderCircle,RotateCcw} from 'lucide-react';
import {supabase} from './lib/supabase';
const quickPrompts=['Create a simple 7-day green habit plan for a student.','Explain how to separate household waste responsibly.','Help me plan a community cleanliness and awareness drive.','Suggest practical ways to save water in my neighbourhood.','Write a short environmental awareness message for our community.'];
export function EcoAIChat({user,compact=false}){
 const [messages,setMessages]=useState([{role:'assistant',content:'Hello! I’m EcoAI, your sustainability learning assistant. Ask me about waste, water, energy, biodiversity, community projects or greener everyday choices.'}]);
 const [draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 async function sendMessage(value=draft){
  const prompt=String(value||'').trim();if(!prompt||busy)return;
  if(!user){setError('Please sign in to use EcoAI.');return;}
  if(!supabase){setError('EcoHub’s Supabase connection is not configured.');return;}
  if(prompt.length>1200){setError('Please keep each message under 1,200 characters.');return;}
  const next=[...messages,{role:'user',content:prompt}];setMessages(next);setDraft('');setError('');setBusy(true);
  const history=next.slice(-9,-1).filter(m=>m.role==='user'||m.role==='assistant').map(m=>({role:m.role==='assistant'?'model':'user',content:m.content}));
  const {data,error:invokeError}=await supabase.functions.invoke('eco-ai',{body:{action:'chat',message:prompt,history}});
  setBusy(false);if(invokeError||!data?.reply){setError(data?.error||invokeError?.message||'EcoAI is temporarily unavailable. Please try again later.');return;}
  setMessages(current=>[...current,{role:'assistant',content:data.reply}]);
 }
 return <section className={'ecoai-chat'+(compact?' ecoai-chat-compact':'')} aria-label="EcoAI chat">
  <header className="ecoai-header"><div className="ecoai-mark"><Bot size={21}/></div><div><strong>EcoAI Assistant</strong><small><span/> Sustainability support · AI-generated</small></div><button type="button" className="ecoai-reset" onClick={()=>{setMessages([{role:'assistant',content:'New conversation started. What would you like to explore?'}]);setError('');}} aria-label="Start a new conversation"><RotateCcw size={15}/></button></header>
  <div className="ecoai-messages" aria-live="polite">{messages.map((message,index)=><article className={'ecoai-message '+(message.role==='user'?'ecoai-user':'ecoai-bot')} key={index}><span>{message.role==='assistant'?<Sparkles size={14}/>: 'You'}</span><p>{message.content}</p></article>)}{busy&&<div className="ecoai-thinking"><LoaderCircle size={16}/> EcoAI is thinking…</div>}</div>
  {messages.length===1&&<div className="ecoai-quick-prompts"><span>TRY ASKING</span>{quickPrompts.map(prompt=><button type="button" key={prompt} onClick={()=>setDraft(prompt)}>{prompt}</button>)}</div>}
  <form className="ecoai-compose" onSubmit={e=>{e.preventDefault();sendMessage();}}><textarea value={draft} onChange={e=>setDraft(e.target.value)} rows="2" maxLength="1200" placeholder="Ask EcoAI a sustainability question…" aria-label="Message EcoAI"/><button type="submit" disabled={busy||!draft.trim()} aria-label="Send message"><Send size={17}/></button></form>
  {error&&<p className="ecoai-error" role="alert">{error}</p>}
  <p className="ecoai-disclaimer">AI can make mistakes. Messages are sent to the configured AI provider for processing and are not saved to your EcoHub profile. Provider data-use terms may apply. Don’t share passwords, contact details or other private information; verify important guidance with trusted local sources.</p>
 </section>;
}
