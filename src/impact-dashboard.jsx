import React, { useEffect, useMemo, useState } from 'react';
import { Activity, CheckCircle2, ClipboardCheck, Leaf, MapPin, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import { supabase } from './lib/supabase';

const categories = ['Cleanliness drive','Waste management','Recycling','Tree plantation','Water conservation','Renewable energy','Food waste reduction','Other'];
const number = (value) => new Intl.NumberFormat('en-IN',{maximumFractionDigits:1}).format(Number(value)||0);
const monthKey = (date) => { const d=new Date(date); return d.getFullYear()+'-'+d.getMonth(); };

function Metric({icon:Icon,label,value,unit}) {
  return <article className="impact-metric"><span className="impact-metric-icon"><Icon size={19}/></span><strong>{value}</strong><small>{label}{unit?' · '+unit:''}</small></article>;
}

function BarChart({title,subtitle,items,valueKey='value',empty='No verified records yet.'}) {
  const max=Math.max(1,...items.map(item=>Number(item[valueKey])||0));
  return <section className="impact-card">
    <div className="impact-card-heading"><div><h3>{title}</h3><p>{subtitle}</p></div><Activity size={19}/></div>
    {items.length ? <div className="impact-bars" role="img" aria-label={title}>
      {items.map((item,index)=><div className="impact-bar-column" key={item.label+index}>
        <strong>{number(item[valueKey])}</strong><div className="impact-bar-track"><span style={{height:Math.max(4,(Number(item[valueKey])||0)/max*100)+'%'}}/></div><small title={item.label}>{item.label}</small>
      </div>)}
    </div> : <div className="impact-empty">{empty}</div>}
  </section>;
}

export function ImpactDashboard({user,isAdmin=false,setNotice=()=>{}}) {
  const [records,setRecords]=useState([]);
  const [allRecords,setAllRecords]=useState([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [loadError,setLoadError]=useState('');
  const [form,setForm]=useState({drive_name:'',category:'Cleanliness drive',area:'',event_date:new Date().toISOString().slice(0,10),people_reached:'',waste_collected_kg:'',trees_planted:'',water_saved_litres:'',notes:''});

  async function refresh() {
    if(!supabase){setLoading(false);setLoadError('Supabase is not configured. Connect the project backend to load verified impact records.');return;}
    setLoading(true);setLoadError('');
    const {data,error}=await supabase.from('drive_impact_records').select('id,drive_name,category,area,event_date,people_reached,waste_collected_kg,trees_planted,water_saved_litres,notes,verified,created_at').order('event_date',{ascending:false}).limit(500);
    if(error){setLoadError(error.message.includes('drive_impact_records')?'Run supabase/drive_impact_dashboard.sql in your Supabase SQL Editor, then refresh.':error.message);setRecords([]);setAllRecords([]);}
    else {setAllRecords(data||[]);setRecords((data||[]).filter(row=>row.verified));}
    setLoading(false);
  }
  useEffect(()=>{refresh();},[isAdmin]);

  const totals=useMemo(()=>records.reduce((acc,row)=>({
    drives:acc.drives+1,
    people:acc.people+(Number(row.people_reached)||0),
    waste:acc.waste+(Number(row.waste_collected_kg)||0),
    trees:acc.trees+(Number(row.trees_planted)||0),
    water:acc.water+(Number(row.water_saved_litres)||0)
  }),{drives:0,people:0,waste:0,trees:0,water:0}),[records]);

  const areaRows=useMemo(()=>{
    const map=new Map();
    records.forEach(row=>{const name=(row.area||'Area not specified').trim();const current=map.get(name)||{label:name,value:0,people:0,categories:new Set()};current.value++;current.people+=Number(row.people_reached)||0;current.categories.add(row.category);map.set(name,current);});
    return [...map.values()].sort((a,b)=>b.value-a.value).slice(0,8);
  },[records]);
  const categoryRows=useMemo(()=>{
    const map=new Map();
    records.forEach(row=>map.set(row.category,(map.get(row.category)||0)+1));
    return [...map.entries()].map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value).slice(0,7);
  },[records]);
  const monthlyRows=useMemo(()=>{
    const now=new Date();
    return Array.from({length:6},(_,i)=>{
      const d=new Date(now.getFullYear(),now.getMonth()-5+i,1);
      const key=monthKey(d);
      return {label:d.toLocaleDateString('en-IN',{month:'short'}),value:records.filter(row=>monthKey(row.event_date)===key).length};
    });
  },[records]);

  async function addDrive(event) {
    event.preventDefault();
    if(!isAdmin||!supabase)return;
    const payload={...form,created_by:user?.id,people_reached:Number(form.people_reached)||0,waste_collected_kg:Number(form.waste_collected_kg)||0,trees_planted:Number(form.trees_planted)||0,water_saved_litres:Number(form.water_saved_litres)||0,verified:false};
    if(!payload.drive_name.trim()||!payload.area.trim()){setNotice('Enter the drive name and affected area.');return;}
    setSaving(true);
    const {error}=await supabase.from('drive_impact_records').insert(payload);
    setSaving(false);
    if(error)setNotice('Could not save drive: '+error.message);
    else {setNotice('Drive saved as pending verification. Verify it after checking the submitted figures.');setForm({drive_name:'',category:'Cleanliness drive',area:'',event_date:new Date().toISOString().slice(0,10),people_reached:'',waste_collected_kg:'',trees_planted:'',water_saved_litres:'',notes:''});refresh();}
  }
  async function verifyDrive(id) {
    if(!isAdmin||!supabase)return;
    const {error}=await supabase.from('drive_impact_records').update({verified:true}).eq('id',id);
    setNotice(error?'Verification failed: '+error.message:'Drive verified and added to the public impact dashboard.');
    if(!error)refresh();
  }

  return <section className="impact-page">
    <div className="impact-hero">
      <div className="impact-eyebrow"><span/> ECOHUB · TRANSPARENT COMMUNITY IMPACT</div>
      <div className="impact-hero-row"><div><h1>Every drive.<br/><em>Visible progress.</em></h1><p>Explore verified community drives, the localities reached and the progress made across environmental initiatives.</p></div><button className="impact-refresh" onClick={refresh} disabled={loading}><RefreshCw size={16}/> Refresh data</button></div>
      <div className="impact-trust"><ShieldCheck size={16}/> Only organizer-verified drive records contribute to these totals.</div>
    </div>
    {loadError&&<div className="impact-alert" role="alert">{loadError}</div>}
    <div className="impact-metrics">
      <Metric icon={CheckCircle2} label="Verified drives" value={number(totals.drives)}/>
      <Metric icon={MapPin} label="Local areas reached" value={number(areaRows.length)}/>
      <Metric icon={Users} label="People reached" value={number(totals.people)}/>
      <Metric icon={Leaf} label="Waste collected" value={number(totals.waste)} unit="kg"/>
    </div>
    <div className="impact-chart-grid">
      <BarChart title="Drive activity" subtitle="Verified drives completed in the last six months" items={monthlyRows} empty="No verified drives in this period yet."/>
      <BarChart title="Impact by initiative" subtitle="Verified drives grouped by environmental focus" items={categoryRows}/>
    </div>
    <section className="impact-card impact-area-card">
      <div className="impact-card-heading"><div><h3>Areas reached by our drives</h3><p>Localities are listed from verified drive records, not estimated map coverage.</p></div><MapPin size={19}/></div>
      {areaRows.length?<div className="impact-area-list">{areaRows.map((area,index)=><div className="impact-area-row" key={area.label}><span className="impact-area-rank">{String(index+1).padStart(2,'0')}</span><div className="impact-area-main"><strong>{area.label}</strong><small>{[...area.categories].join(' · ')}</small></div><div className="impact-area-count"><strong>{area.value}</strong><small>{area.value===1?'drive':'drives'}</small></div><div className="impact-area-people"><strong>{number(area.people)}</strong><small>people reached</small></div></div>)}</div>:<div className="impact-empty">Verified drive locations will appear here once organizers publish their records.</div>}
    </section>
    <div className="impact-chart-grid impact-bottom-grid">
      <Metric icon={Leaf} label="Trees planted" value={number(totals.trees)}/>
      <Metric icon={Activity} label="Water saved" value={number(totals.water)} unit="litres"/>
      <div className="impact-card impact-method"><h3>How progress is counted</h3><p>Each record represents one completed community drive. People reached, waste collected, trees planted and water saved are entered by organizers and counted only after verification. Repeated drives in the same locality are counted separately.</p></div>
    </div>
    {isAdmin&&<section className="impact-admin">
      <div className="impact-admin-heading"><div><span className="impact-eyebrow">ORGANIZER CONTROL</span><h2>Record a community drive</h2><p>Enter the actual figures from a completed drive. New entries remain private until verified.</p></div><ClipboardCheck size={25}/></div>
      <form className="impact-drive-form" onSubmit={addDrive}>
        <label>Drive name<input required maxLength="120" value={form.drive_name} onChange={e=>setForm({...form,drive_name:e.target.value})} placeholder="e.g. Ward 4 Cleanliness Drive"/></label>
        <label>Initiative<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(item=><option key={item}>{item}</option>)}</select></label>
        <label>Affected area / locality<input required maxLength="120" value={form.area} onChange={e=>setForm({...form,area:e.target.value})} placeholder="Locality, ward or village"/></label>
        <label>Drive date<input required type="date" value={form.event_date} onChange={e=>setForm({...form,event_date:e.target.value})}/></label>
        <label>People reached<input type="number" min="0" max="1000000" value={form.people_reached} onChange={e=>setForm({...form,people_reached:e.target.value})} placeholder="0"/></label>
        <label>Waste collected (kg)<input type="number" min="0" step="0.1" value={form.waste_collected_kg} onChange={e=>setForm({...form,waste_collected_kg:e.target.value})} placeholder="0"/></label>
        <label>Trees planted<input type="number" min="0" value={form.trees_planted} onChange={e=>setForm({...form,trees_planted:e.target.value})} placeholder="0"/></label>
        <label>Water saved (litres)<input type="number" min="0" step="0.1" value={form.water_saved_litres} onChange={e=>setForm({...form,water_saved_litres:e.target.value})} placeholder="0"/></label>
        <label className="impact-form-wide">Notes (optional)<textarea maxLength="1000" rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="How were the figures measured? Add a short source or verification note."/></label>
        <button className="btn btn-primary impact-form-wide" disabled={saving}>{saving?'Saving…':'Save drive for verification'}</button>
      </form>
      <div className="impact-pending"><h3>Pending verification ({allRecords.filter(row=>!row.verified).length})</h3>{allRecords.filter(row=>!row.verified).length?allRecords.filter(row=>!row.verified).map(row=><div className="impact-pending-row" key={row.id}><div><strong>{row.drive_name}</strong><small>{row.area} · {row.category} · {new Date(row.event_date).toLocaleDateString('en-IN')}</small></div><button onClick={()=>verifyDrive(row.id)}>Verify and publish</button></div>):<p>No drive records are waiting for verification.</p>}</div>
    </section>}
    {loading&&<p className="impact-loading">Loading verified community impact…</p>}
  </section>;
}
