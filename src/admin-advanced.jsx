import React,{useCallback,useEffect,useState} from 'react';
import {supabase} from './lib/supabase';
import {Activity, Award, Camera, CalendarDays, ClipboardCheck, Flag, MapPin, Megaphone, Recycle, ShieldCheck, Sprout, Users, UserCog} from 'lucide-react';

export function AdminAdvanced({user,setNotice}){
  const [data,setData]=useState({challenges:[],submissions:[],reports:[],listings:[],groups:[],gallery:[],registrations:[]});
  const [stats,setStats]=useState(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [managerAccess,setManagerAccess]=useState(false);
  const [accounts,setAccounts]=useState([]);
  const [accountsPage,setAccountsPage]=useState(1);
  const [accountsHasMore,setAccountsHasMore]=useState(false);
  const [accountQuery,setAccountQuery]=useState('');
  const [challengeQuery,setChallengeQuery]=useState('');
  const [challengeFilter,setChallengeFilter]=useState('all');
  const refresh=useCallback(async()=>{
    if(!supabase||!user)return;
    setBusy(true);setError('');
    const [ch,sub,reps,items,groups,gallery,regs,impact,apps]=await Promise.all([
      supabase.from('eco_challenges').select('id,title,description,category,points,cadence,published,starts_at,ends_at,created_at').order('created_at',{ascending:false}).limit(50),
      supabase.from('challenge_completions').select('id,user_id,challenge_id,evidence_note,status,created_at,eco_challenges(title,points)').eq('status','pending').order('created_at',{ascending:false}).limit(100),
      supabase.from('environmental_reports').select('id,user_id,title,category,area,status,created_at').in('status',['submitted','under_review','in_progress']).order('created_at',{ascending:false}).limit(100),
      supabase.from('marketplace_listings').select('id,title,category,city,status,created_at').in('status',['pending','approved']).order('created_at',{ascending:false}).limit(100),
      supabase.from('eco_groups').select('id,name,group_type,city,approved').eq('approved',false).order('created_at',{ascending:false}).limit(100),
      supabase.from('eco_gallery').select('id,title,description,approved,created_at').eq('approved',false).order('created_at',{ascending:false}).limit(100),
      supabase.from('event_registrations').select('id,user_id,status,created_at,events(title,event_date)').eq('status','registered').order('created_at',{ascending:false}).limit(100),
      supabase.rpc('get_public_impact'),
      supabase.from('volunteer_applications').select('id',{count:'exact',head:true})
    ]);
    const results=[ch,sub,reps,items,groups,gallery,regs,impact,apps];
    const failed=results.find(x=>x.error);
    if(failed){setError(failed.error.message);setNotice('Admin data could not be fully loaded: '+failed.error.message);}
    setData({challenges:ch.data||[],submissions:sub.data||[],reports:reps.data||[],listings:items.data||[],groups:groups.data||[],gallery:gallery.data||[],registrations:regs.data||[]});
    setStats({impact:impact.data||null,applications:apps.count??0});
    const {data:viewer}=await supabase.from('profiles').select('role').eq('id',user.id).maybeSingle();
    const canManageAccounts=['manager','admin'].includes(viewer?.role);
    setManagerAccess(canManageAccounts);
    if(canManageAccounts){
      const {data:accountData,error:accountError}=await supabase.functions.invoke('manager-admin',{body:{action:'list_users',page:accountsPage}});
      if(accountError||accountData?.error)setError(accountError?.message||accountData?.error||'Could not load user accounts.');
      else {setAccounts(accountData.users||[]);setAccountsHasMore(Boolean(accountData.has_more));}
    }else setAccounts([]);
    setBusy(false);
  },[user,setNotice,accountsPage]);
  useEffect(()=>{refresh();},[refresh]);

  async function runAction(action,success){
    setBusy(true);
    try{
      const result=await action();
      if(result?.error){setNotice('Action failed: '+result.error.message);return false;}
      setNotice(success);await refresh();return true;
    }catch(err){setNotice('Action failed: '+(err?.message||'Unexpected error'));return false;}
    finally{setBusy(false);}
  }
  async function createChallenge(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(form);
    const saved=await runAction(()=>supabase.from('eco_challenges').insert({title:fd.get('title'),description:fd.get('description'),category:fd.get('category'),points:Number(fd.get('points')),starts_at:new Date().toISOString(),ends_at:new Date(fd.get('ends_at')).toISOString(),cadence:fd.get('cadence'),published:fd.get('published')==='on',created_by:user.id}),'Challenge saved.');
    if(saved)form.reset();
  }
  async function createLocation(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(e.currentTarget);
    await runAction(()=>supabase.from('eco_locations').insert({name:fd.get('name'),category:fd.get('category'),description:fd.get('description'),address:fd.get('address'),city:fd.get('city'),latitude:Number(fd.get('latitude')),longitude:Number(fd.get('longitude')),external_url:fd.get('external_url')||null,verified:fd.get('verified')==='on',created_by:user.id}),'Environmental location saved.');
    e.currentTarget.reset();
  }
  async function createAnnouncement(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(e.currentTarget);
    await runAction(()=>supabase.from('eco_announcements').insert({title:fd.get('title'),body:fd.get('body'),published:fd.get('published')==='on',created_by:user.id}),'Announcement saved.');
    e.currentTarget.reset();
  }
  async function createDailySlogan(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(form);
    await runAction(()=>supabase.from('eco_daily_slogans').upsert({slogan:fd.get('slogan'),active_date:fd.get('active_date'),published:true,created_by:user.id},{onConflict:'active_date'}),'Daily environmental slogan published.');
    form.reset();
  }
  async function issueCertificate(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(e.currentTarget);const code='ECO-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
    await runAction(()=>supabase.from('eco_certificates').insert({user_id:fd.get('user_id'),title:fd.get('title'),certificate_code:code,issued_by:user.id}),'Certificate issued: '+code);
    e.currentTarget.reset();
  }
  async function verifyContribution(e){
    e.preventDefault();const form=e.currentTarget;const fd=new FormData(e.currentTarget);
    await runAction(()=>supabase.from('contribution_records').insert({user_id:fd.get('user_id'),activity:fd.get('activity'),quantity:Number(fd.get('quantity')),unit:fd.get('unit'),verified:true,verified_by:user.id}),'Contribution verified and EcoPoints awarded.');
    e.currentTarget.reset();
  }
  async function manageChallenge(id,published){
    await runAction(()=>supabase.from('eco_challenges').update({published}).eq('id',id),published?'Challenge published.':'Challenge unpublished.');
  }
  async function reviewChallenge(id,status){
    await runAction(()=>supabase.from('challenge_completions').update({status,reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq('id',id),'Challenge evidence reviewed.');
  }
  async function updateStatus(table,id,values,success){await runAction(()=>supabase.from(table).update(values).eq('id',id),success);}
  async function manageAccount(action,values){
    setBusy(true);
    const {data,error}=await supabase.functions.invoke('manager-admin',{body:{action,...values}});
    setBusy(false);
    if(error||data?.error){setNotice('Account management failed: '+(error?.message||data?.error||'Unknown error'));return;}
    setNotice(data.message||'Account updated.');
    await refresh();
  }
  const filteredAccounts=accounts.filter(account=>[account.email,account.full_name,account.role,account.id].join(' ').toLowerCase().includes(accountQuery.toLowerCase()));
  const filteredChallenges=data.challenges.filter(challenge=>{
    const matchesQuery=[challenge.title,challenge.category,challenge.description].join(' ').toLowerCase().includes(challengeQuery.toLowerCase());
    const matchesStatus=challengeFilter==='all'||(challengeFilter==='published'?challenge.published:!challenge.published);
    return matchesQuery&&matchesStatus;
  });
  const impactBars=[
    {label:'Verified actions',value:Number(stats?.impact?.verified_actions||0)},
    {label:'Tree records',value:Number(stats?.impact?.tree_records||0)},
    {label:'Waste records',value:Number(stats?.impact?.waste_records||0)},
    {label:'Volunteer applications',value:Number(stats?.applications||0)}
  ];
  const maxImpact=Math.max(1,...impactBars.map(item=>item.value));
  const Panel=({children,className=''})=><section className={`admin-advanced-panel ${className}`}>{children}</section>;
  const row=(title,detail,actions)=><div className="admin-advanced-row"><div><strong>{title}</strong><small>{detail}</small></div><div className="admin-advanced-actions">{actions}</div></div>;

  return <section className="admin-advanced">
    <div className="admin-advanced-heading"><div><span className="eyebrow">ADMIN CONTROL CENTER</span><h2>Platform operations</h2><p>Monitor verified impact, manage community challenges and keep EcoHub running smoothly.</p></div><button className="btn btn-outline" onClick={refresh} disabled={busy}>{busy?'Refreshing…':'Refresh records'}</button></div>
    <nav className="admin-quick-nav" aria-label="Admin sections"><a href="#admin-overview">Overview</a><a href="#admin-challenges">Challenges</a><a href="#admin-publishing">Publishing tools</a><a href="#admin-moderation">Moderation</a>{managerAccess&&<a href="#admin-accounts">Accounts</a>}</nav>
    {error&&<div className="admin-advanced-error" role="alert">{error}</div>}
    {managerAccess&&<Panel><div id="admin-accounts" className="admin-section-anchor"/><h3><UserCog/> Manager account control</h3><p className="muted">Search registered accounts, assign roles and suspend or restore access. Account deletion is intentionally excluded to protect user data.</p><input value={accountQuery} onChange={e=>setAccountQuery(e.target.value)} placeholder="Search by name, email, role or account ID" aria-label="Search user accounts"/><div className="admin-advanced-list">{filteredAccounts.map(account=>row(account.full_name||account.email||'EcoHub member',(account.email||account.id)+' · '+account.role+' · joined '+(account.created_at?new Date(account.created_at).toLocaleDateString():'date unavailable'),<><select aria-label={'Change role for '+(account.email||account.id)} value={account.role} disabled={busy||account.id===user.id} onChange={e=>manageAccount('set_role',{user_id:account.id,role:e.target.value})}><option value="member">Member</option><option value="volunteer">Volunteer</option><option value="organizer">Organizer</option><option value="admin">Admin</option><option value="manager">Manager</option></select><button disabled={busy||account.id===user.id} onClick={()=>manageAccount('set_access',{user_id:account.id,enabled:account.is_suspended})}>{account.is_suspended?'Restore access':'Suspend access'}</button></>))}{!filteredAccounts.length&&<p className="muted">No matching accounts.</p>}</div><div className="admin-advanced-actions"><button disabled={busy||accountsPage<=1} onClick={()=>setAccountsPage(page=>Math.max(1,page-1))}>Previous</button><span>Page {accountsPage}</span><button disabled={busy||!accountsHasMore} onClick={()=>setAccountsPage(page=>page+1)}>Next</button></div><small>For safety, you cannot change your own role or suspend your own manager session from this screen.</small></Panel>}
    <div id="admin-overview" className="admin-advanced-stats">
      <div><Activity/><strong>{stats?.impact?.verified_actions??'—'}</strong><span>Verified actions</span></div>
      <div><Sprout/><strong>{stats?.impact?.tree_records??'—'}</strong><span>Tree records</span></div>
      <div><Flag/><strong>{stats?.impact?.waste_records??'—'}</strong><span>Waste records</span></div>
      <div><Users/><strong>{stats?.applications??'—'}</strong><span>Volunteer applications</span></div>
    </div>
    <Panel><div className="admin-impact-head"><div><span className="eyebrow">LIVE PLATFORM SNAPSHOT</span><h3>Environmental impact overview</h3></div><span className="admin-live-pill">Verified totals</span></div><div className="admin-impact-chart" role="img" aria-label={impactBars.map(item=>item.label+': '+item.value).join(', ')}>{impactBars.map(item=><div className="admin-impact-column" key={item.label}><strong>{item.value.toLocaleString()}</strong><div className="admin-impact-column-track"><span style={{height:(item.value/maxImpact*100)+'%'}}/></div><span className="admin-impact-column-label">{item.label}</span></div>)}</div><p className="admin-chart-note">A live comparison of verified platform totals. The chart does not imply a time-based trend or forecast.</p></Panel>
    <div className="admin-advanced-grid" id="admin-publishing">
      <Panel><h3><Sprout/> Publish an eco challenge</h3><form onSubmit={createChallenge}><input name="title" required maxLength="100" placeholder="Challenge title"/><textarea name="description" required maxLength="1000" placeholder="What should participants do?"/><input name="category" required placeholder="Category"/><div className="admin-advanced-fields"><input name="points" type="number" min="1" max="500" defaultValue="20" required/><select name="cadence"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="one_time">One time</option></select></div><label>Ends at<input name="ends_at" type="datetime-local" required/></label><label className="admin-check"><input name="published" type="checkbox"/> Publish now</label><button className="btn btn-primary" disabled={busy}>Save challenge</button></form></Panel>
      <Panel><h3><MapPin/> Add verified map location</h3><form onSubmit={createLocation}><input name="name" required placeholder="Location name"/><select name="category"><option value="cleanliness_drive">Cleanliness drive</option><option value="recycling_centre">Recycling centre</option><option value="tree_plantation">Tree plantation</option><option value="ngo">NGO</option><option value="waste_facility">Waste facility</option><option value="community_project">Community project</option></select><input name="address" required placeholder="Public address"/><input name="city" placeholder="City"/><div className="admin-advanced-fields"><input name="latitude" type="number" min="-90" max="90" step="any" required placeholder="Latitude"/><input name="longitude" type="number" min="-180" max="180" step="any" required placeholder="Longitude"/></div><input name="external_url" type="url" placeholder="Official website or navigation link (optional)"/><textarea name="description" placeholder="Description"/><label className="admin-check"><input name="verified" type="checkbox"/> Mark verified after checking details</label><button className="btn btn-primary" disabled={busy}>Save location</button></form></Panel>
      <Panel><h3><Megaphone/> Publish an announcement</h3><form onSubmit={createAnnouncement}><input name="title" required placeholder="Announcement title"/><textarea name="body" required placeholder="Announcement message"/><label className="admin-check"><input name="published" type="checkbox"/> Publish now</label><button className="btn btn-primary" disabled={busy}>Save announcement</button></form></Panel>
      <Panel><h3><Megaphone/> Set daily environmental slogan</h3><form onSubmit={createDailySlogan}><input name="slogan" required minLength="8" maxLength="240" placeholder="Daily environmental slogan"/><label>Display date<input name="active_date" type="date" defaultValue={new Date().toISOString().slice(0,10)} required/></label><button className="btn btn-primary" disabled={busy}>Publish slogan</button><small>One published slogan per date. This replaces the rotating fallback text on the home page for that date.</small></form></Panel>
      <Panel><h3><Award/> Issue a participation certificate</h3><form onSubmit={issueCertificate}><input name="user_id" required placeholder="Participant account UUID"/><input name="title" required placeholder="Verified program or event name"/><button className="btn btn-primary" disabled={busy}>Issue certificate</button><small>Issue only after confirming the participant's attendance or contribution.</small></form></Panel>
      <Panel><h3><ShieldCheck/> Verify a contribution</h3><form onSubmit={verifyContribution}><input name="user_id" required placeholder="Volunteer account UUID"/><input name="activity" required placeholder="Activity (e.g. Volunteer hours, Trees planted)"/><div className="admin-advanced-fields"><input name="quantity" type="number" min="0.01" step="any" required placeholder="Quantity"/><input name="unit" required placeholder="Unit (hours, trees, kg)"/></div><button className="btn btn-primary" disabled={busy}>Verify contribution</button><small>Only verified records contribute to personal impact totals and EcoPoints.</small></form></Panel>
    </div>
    <Panel className="admin-challenge-manager"><div id="admin-challenges" className="admin-section-anchor"/><div className="admin-challenge-heading"><div><span className="eyebrow">CHALLENGE LIBRARY</span><h3>Manage eco challenges</h3><p>Search the challenge catalogue and publish or pause activities.</p></div><span className="admin-count-pill">{data.challenges.length} loaded</span></div><div className="admin-challenge-toolbar"><input value={challengeQuery} onChange={e=>setChallengeQuery(e.target.value)} placeholder="Search title, category or description" aria-label="Search eco challenges"/><select value={challengeFilter} onChange={e=>setChallengeFilter(e.target.value)} aria-label="Filter challenges"><option value="all">All challenges</option><option value="published">Published</option><option value="draft">Drafts</option></select></div><div className="admin-challenge-table-wrap"><table className="admin-challenge-table"><thead><tr><th>Challenge</th><th>Category</th><th>Points</th><th>Frequency</th><th>Ends</th><th>Status</th><th>Action</th></tr></thead><tbody>{filteredChallenges.map(challenge=><tr key={challenge.id}><td><strong>{challenge.title}</strong><small>{challenge.description||'No description'}</small></td><td>{challenge.category||'—'}</td><td>{challenge.points}</td><td>{String(challenge.cadence||'one_time').replace('_',' ')}</td><td>{challenge.ends_at?new Date(challenge.ends_at).toLocaleDateString():'No end date'}</td><td><span className={'admin-status '+(challenge.published?'is-published':'is-draft')}>{challenge.published?'Published':'Draft'}</span></td><td><button className="admin-table-action" disabled={busy} onClick={()=>manageChallenge(challenge.id,!challenge.published)}>{challenge.published?'Unpublish':'Publish'}</button></td></tr>)}</tbody></table>{!filteredChallenges.length&&<p className="admin-empty-state">No challenges match this filter.</p>}</div></Panel>
    <div className="admin-advanced-grid" id="admin-moderation">
      <Panel><h3><ClipboardCheck/> Challenge evidence ({data.submissions.length})</h3>{data.submissions.length?data.submissions.map(x=>row(x.eco_challenges?.title||'Challenge',x.evidence_note||x.user_id,<><button onClick={()=>reviewChallenge(x.id,'approved')}>Approve</button><button onClick={()=>reviewChallenge(x.id,'rejected')}>Reject</button></>)):<p className="muted">No pending challenge evidence.</p>}</Panel>
      <Panel><h3><Flag/> Environmental reports ({data.reports.length})</h3>{data.reports.length?data.reports.map(x=>row(x.title,x.category+' · '+(x.area||x.user_id),<select value={x.status} onChange={e=>updateStatus('environmental_reports',x.id,{status:e.target.value},'Report status updated.')}><option value="submitted">Submitted</option><option value="under_review">Under review</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="rejected">Rejected</option></select>)):<p className="muted">No active environmental reports.</p>}</Panel>
      <Panel><h3><Recycle/> Marketplace moderation ({data.listings.filter(x=>x.status==='pending').length})</h3>{data.listings.length?data.listings.map(x=>row(x.title,x.category+' · '+(x.city||'No city'),<select value={x.status} onChange={e=>updateStatus('marketplace_listings',x.id,{status:e.target.value},'Marketplace listing moderated.')}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="closed">Closed</option></select>)):<p className="muted">No marketplace listings.</p>}</Panel>
      <Panel><h3><Users/> Group approvals ({data.groups.length})</h3>{data.groups.length?data.groups.map(x=>row(x.name,x.group_type+' · '+(x.city||'No city'),<button onClick={()=>updateStatus('eco_groups',x.id,{approved:true},'Community group approved.')}>Approve</button>)):<p className="muted">No groups waiting for approval.</p>}</Panel>
      <Panel><h3><Camera/> Gallery moderation ({data.gallery.length})</h3>{data.gallery.length?data.gallery.map(x=>row(x.title,x.description||'No description',<button onClick={()=>updateStatus('eco_gallery',x.id,{approved:true},'Gallery image approved.')}>Approve</button>)):<p className="muted">No gallery submissions waiting.</p>}</Panel>
      <Panel><h3><CalendarDays/> Event attendance ({data.registrations.length})</h3>{data.registrations.length?data.registrations.map(x=>row(x.events?.title||'Event',x.events?.event_date?new Date(x.events.event_date).toLocaleString():x.user_id,<button onClick={()=>updateStatus('event_registrations',x.id,{status:'attended'},'Attendance verified.')}>Mark attended</button>)):<p className="muted">No active registrations to review.</p>}</Panel>
    </div>
  </section>;
}
