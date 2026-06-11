import React, { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Package, TrendingUp, CheckCircle, XCircle, Loader2, UploadCloud, BarChart2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const CATS = [
  'Productivity','Design','Developer Tools','Finance','Education',
  'Health & Fitness','Entertainment','Security','Weather','Media','Games',
];
const INIT = { name:'', description:'', category:'Productivity', version:'1.0.0', releaseNotes:'' };

/* ─── Toast ────────────────────────────────────────────────────────── */
const Toast = ({ toast }) => (
  <AnimatePresence>
    {toast && (
      <motion.div
        initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
        style={{
          position:'fixed', top:72, left:'50%', transform:'translateX(-50%)', zIndex:200,
          display:'flex', alignItems:'center', gap:10,
          padding:'12px 18px', borderRadius:'var(--r)',
          background: toast.type==='success' ? 'rgba(50,215,75,.1)' : 'rgba(255,69,58,.1)',
          border: `1px solid ${toast.type==='success' ? 'rgba(50,215,75,.3)' : 'rgba(255,69,58,.3)'}`,
          boxShadow:'0 8px 32px rgba(0,0,0,.4)',
          maxWidth: 440, whiteSpace:'nowrap',
        }}
      >
        {toast.type==='success'
          ? <CheckCircle size={16} style={{ color:'var(--green)', flexShrink:0 }} />
          : <XCircle    size={16} style={{ color:'var(--red)',   flexShrink:0 }} />
        }
        <span style={{ fontSize:13, fontWeight:500, color:'var(--text)' }}>{toast.message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ─── Stat Card ────────────────────────────────────────────────────── */
const StatCard = ({ value, label, color }) => (
  <div className="card" style={{ padding:'22px 24px' }}>
    <p style={{ fontSize:28, fontWeight:800, color, letterSpacing:'-0.03em', marginBottom:4 }}>{value}</p>
    <p style={{ fontSize:13, color:'var(--text-2)' }}>{label}</p>
  </div>
);

/* ─── Developer Dashboard ──────────────────────────────────────────── */
const DeveloperDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tab, setTab]           = useState('apps');
  const [myApps, setMyApps]     = useState([]);
  const [myReviews, setMyReviews] = useState({});
  const [form, setForm]         = useState(INIT);
  const [saving, setSaving]     = useState(false);
  const [loading, setLoading]   = useState(true);
  const [toast, setToast]       = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchMyApps = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await api.get('/apps/public/all');
      const filtered = res.data.filter(a => a.developerId === user.id);
      setMyApps(filtered);
      const revs = await Promise.all(filtered.map(a => api.get(`/reviews/app/${a.id}`).catch(() => ({ data: [] }))));
      const rMap = {};
      filtered.forEach((a, i) => rMap[a.id] = revs[i].data || []);
      setMyReviews(rMap);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMyApps(); }, [user]);

  const ch = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) {
      showToast('error', 'App name and description are required.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/apps/developer/upload', {
        name: form.name, description: form.description,
        category: form.category, version: form.version,
        releaseNotes: form.releaseNotes,
        developerId: user.id,
      });
      showToast('success', `"${form.name}" has been published! 🎉`);
      setForm(INIT);
      setTab('apps');
      await fetchMyApps();
    } catch (err) {
      showToast('error', err.response?.data?.message || err.response?.data?.error || 'Publish failed. Try again.');
    } finally { setSaving(false); }
  };

  const totalDl = myApps.reduce((s, a) => s + (a.downloadCount || 0), 0);

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px 80px' }}>
      <Toast toast={toast} />

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} style={{ marginBottom:32 }}>
        <h1 style={{ fontSize:26, fontWeight:700, letterSpacing:'-0.03em', color:'var(--text)', marginBottom:4 }}>
          Developer Console
        </h1>
        <p style={{ fontSize:14, color:'var(--text-2)' }}>
          Welcome back, <span style={{ color:'var(--blue-h)', fontWeight:600 }}>{user?.name}</span>
        </p>
      </motion.div>

      {/* ── Stat row ────────────────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:32 }}>
        <StatCard value={myApps.length}              label="Published apps"    color="var(--blue-h)" />
        <StatCard value={totalDl.toLocaleString()}   label="Total downloads"  color="var(--green)" />
        <StatCard value="4.7 ★"                      label="Average rating"   color="var(--yellow)" />
      </div>

      {/* ── Tab switcher ─────────────────────────────────────────── */}
      <div style={{
        display:'inline-flex', gap:4, padding:4,
        background:'var(--bg-card)', border:'1px solid var(--border)',
        borderRadius:'var(--r-sm)', marginBottom:28,
      }}>
        {[
          { id:'apps', label:'My Apps' },
          { id:'upload', label:'Publish New App' },
          { id:'analytics', label:'Analytics' }
        ].map(t => (
          <motion.button
            key={t.id} whileTap={{ scale:0.96 }}
            onClick={() => setTab(t.id)}
            style={{
              padding:'8px 18px', borderRadius:8, border:'none', cursor:'pointer',
              fontSize:13, fontWeight:600, transition:'all .18s',
              background: tab===t.id ? 'var(--blue)' : 'transparent',
              color: tab===t.id ? '#fff' : 'var(--text-2)',
            }}
          >
            {t.label}
          </motion.button>
        ))}
      </div>

      {/* ── Panels ───────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">

        {/* My Apps */}
        {tab==='apps' && (
          <motion.div key="apps" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            {loading ? (
              <div style={{ display:'flex', justifyContent:'center', padding:'80px 0' }}>
                <Loader2 size={28} style={{ color:'var(--blue-h)', animation:'spin .8s linear infinite' }} />
              </div>
            ) : myApps.length === 0 ? (
              <div className="card" style={{ padding:'64px 32px', textAlign:'center' }}>
                <div style={{ fontSize:52, marginBottom:16 }}>📦</div>
                <p style={{ fontSize:18, fontWeight:700, color:'var(--text)', marginBottom:8 }}>No apps published yet</p>
                <p style={{ fontSize:14, color:'var(--text-2)', marginBottom:24 }}>
                  Publish your first app and reach thousands of users on AppVerse.
                </p>
                <button className="btn-primary" onClick={() => setTab('upload')}>
                  <Plus size={15} /> Publish first app
                </button>
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:12 }}>
                {myApps.map((a,i) => (
                  <motion.div
                    key={a.id}
                    initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
                    transition={{ delay: i*0.07 }}
                    className="card"
                    style={{ padding:'18px 20px' }}
                  >
                    <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:14 }}>
                      <div className={`${getGradient(a.id)} shrink-0 flex items-center justify-center shadow`}
                        style={{ width:46, height:46, borderRadius:12, fontSize:22 }}>
                        {getCategoryIcon(a.category)}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p style={{ fontWeight:600, fontSize:14, color:'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                          {a.name}
                        </p>
                        <p style={{ fontSize:12, color:'var(--text-2)', marginTop:2 }}>
                          {a.category} &nbsp;·&nbsp; v{a.version}
                        </p>
                      </div>
                      <span className="badge-green" style={{ flexShrink:0, marginTop:1 }}>Live</span>
                    </div>
                    <p style={{ fontSize:12, color:'var(--text-2)', lineHeight:1.55, marginBottom:14,
                      overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
                      {a.description}
                    </p>
                    <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-3)',
                      paddingTop:12, borderTop:'1px solid var(--border)' }}>
                      <span>↓ {(a.downloadCount||0).toLocaleString()} downloads</span>
                      <span style={{ color:'var(--yellow)' }}>★ 4.7</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Analytics Tab */}
        {tab==='analytics' && (
          <motion.div key="analytics" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            <div className="card" style={{ padding:'32px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
                <div style={{ width:36, height:36, borderRadius:10,
                  background:'rgba(50,215,75,.1)', border:'1px solid rgba(50,215,75,.2)',
                  display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <BarChart2 size={17} style={{ color:'var(--green)' }} />
                </div>
                <div>
                  <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>App Downloads Analytics</h2>
                  <p style={{ fontSize:12, color:'var(--text-2)', marginTop:1 }}>Compare performance across your portfolio</p>
                </div>
              </div>

              {myApps.length === 0 ? (
                <p style={{ color:'var(--text-2)', fontSize:14 }}>No data to display. Publish an app first.</p>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:16, marginTop:32 }}>
                  {myApps.sort((a,b) => (b.downloadCount||0) - (a.downloadCount||0)).map(a => {
                    const maxDl = Math.max(...myApps.map(x => x.downloadCount||0), 1);
                    const pct = Math.round(((a.downloadCount||0) / maxDl) * 100);
                    return (
                      <div key={a.id} style={{ display:'flex', alignItems:'center', gap:16 }}>
                        <div style={{ width:160, fontSize:13, fontWeight:500, color:'var(--text)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                          {a.name}
                        </div>
                        <div style={{ flex:1, height:12, background:'rgba(255,255,255,.05)', borderRadius:999, overflow:'hidden' }}>
                          <motion.div
                            initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.8, ease:'easeOut' }}
                            style={{ height:'100%', borderRadius:999, background:'linear-gradient(90deg, var(--blue), var(--blue-h))' }}
                          />
                        </div>
                        <div style={{ width:60, textAlign:'right', fontSize:13, fontWeight:600, color:'var(--text-2)' }}>
                          {(a.downloadCount||0).toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {myApps.length > 0 && (
                <div style={{ marginTop:40, borderTop:'1px solid var(--border)', paddingTop:32 }}>
                  <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text)', marginBottom:20 }}>Reviews & Sentiment</h3>
                  {myApps.map(a => {
                    const revs = myReviews[a.id] || [];
                    const pos = revs.filter(r => r.sentiment === 'POSITIVE').length;
                    const neu = revs.filter(r => r.sentiment === 'NEUTRAL').length;
                    const neg = revs.filter(r => r.sentiment === 'NEGATIVE').length;
                    const tot = pos + neu + neg || 1;
                    return (
                      <div key={'rev'+a.id} style={{ marginBottom:32 }}>
                        <h4 style={{ fontSize:14, fontWeight:600, color:'var(--text)', marginBottom:12 }}>{a.name}</h4>
                        {/* Donut bar */}
                        <div style={{ display:'flex', height:12, borderRadius:999, overflow:'hidden', marginBottom:12 }}>
                          <div style={{ width:`${pos/tot*100}%`, background:'var(--green)' }} />
                          <div style={{ width:`${neu/tot*100}%`, background:'var(--text-3)' }} />
                          <div style={{ width:`${neg/tot*100}%`, background:'var(--red)' }} />
                        </div>
                        {/* List */}
                        {revs.length === 0 ? <p style={{fontSize:12, color:'var(--text-2)'}}>No reviews yet.</p> : revs.map(r => (
                          <div key={r.id} style={{ padding:'10px 14px', background:'rgba(255,255,255,.02)', borderRadius:8, marginBottom:8 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                              <span style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>{r.userName}</span>
                              <span style={{ fontSize:11, color:'var(--yellow)' }}>{r.rating}★</span>
                              {r.sentiment === 'POSITIVE' && <span className="badge-green">Positive</span>}
                              {r.sentiment === 'NEGATIVE' && <span style={{ padding:'2px 8px', borderRadius:999, fontSize:10, fontWeight:600, background:'rgba(255,69,58,.1)', color:'var(--red)' }}>Negative</span>}
                              {r.isFake && <span style={{ padding:'2px 8px', borderRadius:999, fontSize:10, fontWeight:600, background:'rgba(255,159,10,.1)', color:'var(--orange)', border:'1px solid rgba(255,159,10,.2)' }}>Fake Detected</span>}
                            </div>
                            <p style={{ fontSize:12, color:'var(--text-2)' }}>{r.reviewText}</p>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Publish form */}
        {tab==='upload' && (
          <motion.div key="upload" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            <div className="card" style={{ maxWidth:560, padding:'32px 36px' }}>
              {/* Section header */}
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:24 }}>
                <div style={{ width:36, height:36, borderRadius:10,
                  background:'rgba(10,132,255,.1)', border:'1px solid rgba(10,132,255,.2)',
                  display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <UploadCloud size={17} style={{ color:'var(--blue-h)' }} />
                </div>
                <div>
                  <h2 style={{ fontSize:16, fontWeight:700, color:'var(--text)' }}>Publish New App</h2>
                  <p style={{ fontSize:12, color:'var(--text-2)', marginTop:1 }}>Fill in the details to list on the marketplace</p>
                </div>
              </div>

              <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
                {/* Name */}
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-2)', marginBottom:8 }}>
                    App name <span style={{ color:'var(--red)' }}>*</span>
                  </label>
                  <input value={form.name} onChange={ch('name')} required
                    placeholder="e.g. TaskFlow Pro" style={{ padding:'11px 14px' }} />
                </div>

                {/* Category + Version */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <div>
                    <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-2)', marginBottom:8 }}>
                      Category
                    </label>
                    <select value={form.category} onChange={ch('category')} style={{ padding:'11px 14px' }}>
                      {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-2)', marginBottom:8 }}>
                      Version
                    </label>
                    <input value={form.version} onChange={ch('version')} required
                      placeholder="1.0.0" style={{ padding:'11px 14px' }} />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-2)', marginBottom:8 }}>
                    Description <span style={{ color:'var(--red)' }}>*</span>
                  </label>
                  <textarea value={form.description} onChange={ch('description')} required rows={4}
                    placeholder="Describe what your app does, its key features, and who it's for…"
                    style={{ padding:'11px 14px', resize:'vertical' }} />
                </div>

                {/* Release Notes */}
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-2)', marginBottom:8 }}>
                    Release Notes
                  </label>
                  <textarea value={form.releaseNotes} onChange={ch('releaseNotes')} rows={3}
                    placeholder="What's new in this version?"
                    style={{ padding:'11px 14px', resize:'vertical' }} />
                </div>

                {/* Live preview */}
                <AnimatePresence>
                  {form.name.trim() && (
                    <motion.div
                      initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}
                      style={{
                        background:'rgba(10,132,255,.07)', border:'1px solid rgba(10,132,255,.18)',
                        borderRadius:'var(--r-sm)', padding:'14px 16px',
                        overflow:'hidden',
                      }}
                    >
                      <p className="label-caps" style={{ color:'var(--blue-h)', marginBottom:10 }}>Preview</p>
                      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div className={`${getGradient(1)} flex items-center justify-center`}
                          style={{ width:40, height:40, borderRadius:10, fontSize:20, flexShrink:0 }}>
                          {getCategoryIcon(form.category)}
                        </div>
                        <div>
                          <p style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{form.name}</p>
                          <p style={{ fontSize:12, color:'var(--text-2)', marginTop:2 }}>
                            {form.category} &nbsp;·&nbsp; v{form.version}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit" whileTap={{ scale:0.97 }} disabled={saving}
                  className="btn-primary"
                  style={{ width:'100%', padding:13, marginTop:4, opacity: saving ? 0.65 : 1 }}
                >
                  {saving
                    ? <><Loader2 size={15} style={{ animation:'spin .8s linear infinite' }} /> Publishing…</>
                    : <><Plus size={15} /> Publish to Marketplace</>
                  }
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default DeveloperDashboard;
