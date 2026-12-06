import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, Droplets, Recycle, Sun, Leaf, HeartHandshake, Sprout, Menu, X, LogIn, LogOut, CheckCircle2, Calculator, MapPin, Users, TreePine } from 'lucide-react';
import { supabase } from './lib/supabase';
import './style.css';

const pillars = [
  { icon: Recycle, title: 'Waste & Recycling', text: 'Reduce waste, find recycling options and give useful materials a second life.' },
  { icon: Sun, title: 'Clean Energy', text: 'Explore renewable energy and practical ways to reduce energy use.' },
  { icon: Droplets, title: 'Water Conservation', text: 'Learn water-saving habits and support local conservation efforts.' },
  { icon: HeartHandshake, title: 'Food Sharing', text: 'Help connect surplus food with community organisations safely.' },
  { icon: Sprout, title: 'Green Communities', text: 'Join tree-planting, clean-up and neighbourhood campaigns.' },
  { icon: Leaf, title: 'Sustainable Living', text: 'Make everyday choices that are better for people and the planet.' }
];

function App() {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [report, setReport] = useState({ category: 'Waste', title: '', description: '', area: '' });
  const [volunteer, setVolunteer] = useState({ full_name: '', email: '', interests: '', skills: '', availability: '' });
  const [electricity, setElectricity] = useState(8);
  const [water, setWater] = useState(100);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  async function authenticate(e) {
    e.preventDefault();
    if (!supabase) { setNotice('Add your Supabase URL and anon key to enable accounts.'); return; }
    const action = authMode === 'login' ? supabase.auth.signInWithPassword({ email, password }) : supabase.auth.signUp({ email, password });
    const { error } = await action;
    setNotice(error ? error.message : (authMode === 'login' ? 'Welcome back!' : 'Account created. Check your email if confirmation is enabled.'));
    if (!error && authMode === 'login') setAuthOpen(false);
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setNotice('You have signed out.');
  }

  async function submitReport(e) {
    e.preventDefault();
    if (!user || !supabase) { setNotice('Sign in with a configured Supabase project to submit a report.'); return; }
    const { error } = await supabase.from('environmental_reports').insert({ ...report, user_id: user.id });
    setNotice(error ? error.message : 'Report submitted. Thank you for helping your community.');
    if (!error) setReport({ category: 'Waste', title: '', description: '', area: '' });
  }

  async function applyVolunteer(e) {
    e.preventDefault();
    if (!user || !supabase) { setNotice('Sign in with a configured Supabase project to apply as a volunteer.'); return; }
    const { error } = await supabase.from('volunteer_applications').insert({
      ...volunteer, user_id: user.id, interests: volunteer.interests.split(',').map(x => x.trim()).filter(Boolean)
    });
    setNotice(error ? error.message : 'Volunteer application submitted.');
    if (!error) setVolunteer({ full_name: '', email: '', interests: '', skills: '', availability: '' });
  }

  return <div>
    <header className="nav">
      <a className="brand" href="#"><span className="brand-mark"><Leaf size={22}/></span>eco<span>hub</span></a>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <a href="#pillars" onClick={() => setMenuOpen(false)}>Explore</a><a href="#volunteer" onClick={() => setMenuOpen(false)}>Volunteer</a><a href="#report" onClick={() => setMenuOpen(false)}>Report an issue</a><a href="#tools" onClick={() => setMenuOpen(false)}>Impact tools</a>
      </nav>
      <div className="nav-actions">{user ? <button className="btn btn-outline" onClick={signOut}><LogOut size={16}/> Sign out</button> : <button className="btn btn-primary" onClick={() => setAuthOpen(true)}><LogIn size={16}/> Join EcoHub</button>}<button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow"><span/> A COMMUNITY FOR A GREENER TOMORROW</div>
          <h1>Small actions.<br/><em>Big impact.</em></h1>
          <p className="hero-lead">A better planet starts with people who care. Discover local environmental action, share your skills and make sustainable living part of everyday life.</p>
          <div className="hero-buttons"><a className="btn btn-primary btn-large" href="#pillars">Explore initiatives <ArrowUpRight size={18}/></a><a className="text-link" href="#volunteer">Become a volunteer <span>↗</span></a></div>
          <div className="hero-note"><span className="avatar-stack"><i>🌱</i><i>🌍</i><i>💚</i></span><span>Change grows when we grow together.</span></div>
        </div>
        <div className="hero-art"><div className="sun-orb"/><div className="art-label label-top">LIVE SUSTAINABLY</div><div className="leaf-illustration"><TreePine size={180} strokeWidth={0.8}/></div><div className="art-card"><span className="art-card-icon"><Sprout size={20}/></span><div><strong>Every action counts</strong><small>Start where you are.</small></div></div><div className="art-label label-bottom">ONE PLANET · ONE COMMUNITY</div></div>
      </section>

      <section className="ticker"><span>GROW TOGETHER</span><b>✳</b><span>ACT LOCALLY</span><b>✳</b><span>LIVE CONSCIOUSLY</span><b>✳</b><span>MAKE IT COUNT</span></section>

      <section className="section" id="pillars"><div className="section-head"><div><div className="eyebrow">WHERE CHANGE BEGINS</div><h2>Find your way to<br/><em>make a difference.</em></h2></div><p>Choose an area you care about. Every contribution—big or small—moves us towards a more sustainable future.</p></div>
        <div className="pillar-grid">{pillars.map(({icon: Icon,title,text},i)=><article className="pillar-card" key={title}><div className="pillar-top"><span className="pillar-icon"><Icon size={23}/></span><span className="pillar-number">0{i+1}</span></div><h3>{title}</h3><p>{text}</p><a href="#volunteer" aria-label={'Explore '+title}>Explore <ArrowUpRight size={16}/></a></article>)}</div>
      </section>

      <section className="split-section" id="volunteer"><div className="split-visual"><div className="visual-circle"><Sprout size={100} strokeWidth={1}/></div><div className="visual-caption"><span>01 / TAKE PART</span><strong>Be part of<br/>something good.</strong></div></div>
        <div className="split-content"><div className="eyebrow">YOUR TIME CAN CHANGE THINGS</div><h2>Bring your energy.<br/><em>Grow the change.</em></h2><p>Whether you can help for an hour or lead a campaign, your skills can support a cleaner, kinder community.</p>
          <form className="form-card" onSubmit={applyVolunteer}><h3>Volunteer registration</h3><div className="form-row"><input required placeholder="Full name" value={volunteer.full_name} onChange={e=>setVolunteer({...volunteer,full_name:e.target.value})}/><input required type="email" placeholder="Email address" value={volunteer.email} onChange={e=>setVolunteer({...volunteer,email:e.target.value})}/></div><input placeholder="Interests (e.g. recycling, trees)" value={volunteer.interests} onChange={e=>setVolunteer({...volunteer,interests:e.target.value})}/><div className="form-row"><input placeholder="Skills" value={volunteer.skills} onChange={e=>setVolunteer({...volunteer,skills:e.target.value})}/><input placeholder="Availability" value={volunteer.availability} onChange={e=>setVolunteer({...volunteer,availability:e.target.value})}/></div><button className="btn btn-primary" type="submit">Submit application <ArrowUpRight size={17}/></button></form>
        </div>
      </section>

      <section className="report-section" id="report"><div><div className="eyebrow">NOTICE SOMETHING?</div><h2>Your neighbourhood.<br/><em>Your voice.</em></h2><p>Help bring local environmental concerns into view. Share an issue so it can be reviewed by the community team.</p></div>
        <form className="form-card report-card" onSubmit={submitReport}><h3>Report an environmental issue</h3><select value={report.category} onChange={e=>setReport({...report,category:e.target.value})}><option>Waste</option><option>Water</option><option>Air quality</option><option>Green spaces</option><option>Other</option></select><input required placeholder="Issue title" value={report.title} onChange={e=>setReport({...report,title:e.target.value})}/><textarea required placeholder="Describe what you noticed" rows="3" value={report.description} onChange={e=>setReport({...report,description:e.target.value})}/><input placeholder="Area or locality (avoid private addresses)" value={report.area} onChange={e=>setReport({...report,area:e.target.value})}/><button className="btn btn-primary" type="submit">Send report <ArrowUpRight size={17}/></button></form>
      </section>

      <section className="tools-section" id="tools"><div className="eyebrow">MEASURE YOUR EVERYDAY IMPACT</div><h2>Better habits, <em>one step at a time.</em></h2><div className="tools-grid"><div className="tool-card"><span className="tool-icon"><Calculator/></span><h3>Electricity cost estimator</h3><p>Estimate monthly cost based on your daily electricity use.</p><label>Units used per day <strong>{electricity} kWh</strong></label><input type="range" min="1" max="30" value={electricity} onChange={e=>setElectricity(+e.target.value)}/><div className="estimate"><small>Estimated monthly cost at ₹8/unit</small><strong>₹{(electricity*30*8).toLocaleString('en-IN')}</strong></div></div><div className="tool-card"><span className="tool-icon blue"><Droplets/></span><h3>Water-saving estimator</h3><p>Explore how much water a household could save with mindful use.</p><label>Daily saving target <strong>{water} litres</strong></label><input type="range" min="10" max="300" step="10" value={water} onChange={e=>setWater(+e.target.value)}/><div className="estimate"><small>Potential monthly water savings</small><strong>{(water*30).toLocaleString('en-IN')} L</strong></div></div></div><p className="disclaimer">Estimates are illustrative. Actual bills and savings depend on local tariffs and usage.</p></section>

      <section className="cta"><div className="cta-leaf"><Leaf size={50}/></div><div><div className="eyebrow">THE FUTURE IS A SHARED PROJECT</div><h2>Let's make good things <em>grow.</em></h2><p>One community. Countless ways to help.</p></div><button className="btn btn-light" onClick={()=>setAuthOpen(true)}>Join the community <ArrowUpRight size={18}/></button></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><Leaf size={20}/></span>eco<span>hub</span></a><p>Thoughtful living. Collective action. A greener tomorrow.</p><span>© {new Date().getFullYear()} EcoHub</span></footer>

    {notice && <div className="toast" role="status"><CheckCircle2 size={18}/>{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
    {authOpen && <div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="auth-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAuthOpen(false)} aria-label="Close"><X/></button><div className="eyebrow">WELCOME TO ECOHUB</div><h2>{authMode==='login'?'Good to see you.':'Join the movement.'}</h2><p>Sign in or create an account to take part in community action.</p><form onSubmit={authenticate}><input required type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/><input required minLength="6" type="password" placeholder="Password (at least 6 characters)" value={password} onChange={e=>setPassword(e.target.value)}/><button className="btn btn-primary" type="submit">{authMode==='login'?'Sign in':'Create account'}</button></form><button className="switch-auth" onClick={()=>setAuthMode(authMode==='login'?'signup':'login')}>{authMode==='login'?'New here? Create an account':'Already registered? Sign in'}</button></div></div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
