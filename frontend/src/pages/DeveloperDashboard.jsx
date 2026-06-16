import React, { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Package, TrendingUp, CheckCircle, XCircle, Loader2, UploadCloud, BarChart2, LayoutDashboard, Settings } from 'lucide-react';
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
        initial={{ opacity:0, y:-20, scale: 0.95 }} 
        animate={{ opacity:1, y:0, scale: 1 }} 
        exit={{ opacity:0, y:-20, scale: 0.95 }}
        style={{
          position:'fixed', top:80, left:'50%', transform:'translateX(-50%)', zIndex:200,
          display:'flex', alignItems:'center', gap:12,
          padding:'14px 20px', borderRadius:'14px',
          background: toast.type==='success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: `1px solid ${toast.type==='success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          boxShadow: `0 10px 40px ${toast.type==='success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
          backdropFilter: 'blur(12px)',
          maxWidth: 480, whiteSpace:'nowrap',
        }}
      >
        {toast.type==='success'
          ? <CheckCircle size={18} className="text-emerald-400 shrink-0" />
          : <XCircle    size={18} className="text-red-400 shrink-0" />
        }
        <span className="text-[14px] font-medium text-white">{toast.message}</span>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ─── Stat Card ────────────────────────────────────────────────────── */
const StatCard = ({ value, label, color, icon: Icon }) => (
  <motion.div 
    whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }}
    className="glass-card flex flex-col justify-between" 
    style={{ padding: '24px' }}
  >
    <div className="flex justify-between items-start mb-6">
      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
        <Icon size={22} style={{ color }} />
      </div>
      <span className="text-xs font-semibold text-zinc-500 bg-white/5 px-2 py-1 rounded-md">Last 30 days</span>
    </div>
    <div>
      <p style={{ fontSize: 32, fontWeight: 800, color, letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</p>
      <p className="text-[14px] font-medium text-zinc-400 mt-2">{label}</p>
    </div>
  </motion.div>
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
    <div className="max-w-6xl mx-auto px-6 py-12 pb-32">
      <Toast toast={toast} />

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-3">
            Developer Console
          </h1>
          <p className="text-lg text-zinc-400">
            Welcome back, <span className="text-blue-400 font-semibold">{user?.name}</span>. Let's build something great.
          </p>
        </div>
        <button onClick={() => setTab('upload')} className="btn-primary w-full md:w-auto self-start">
          <Plus size={18} /> New App
        </button>
      </motion.div>

      {/* ── Stat row ────────────────────────────────────────────── */}
      <motion.div 
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
      >
        <StatCard value={myApps.length}              label="Published Applications"    color="var(--primary-h)" icon={Package} />
        <StatCard value={totalDl.toLocaleString()}   label="Total Downloads"          color="var(--green)" icon={TrendingUp} />
        <StatCard value="4.7"                      label="Average Rating"           color="var(--yellow)" icon={Star} />
      </motion.div>

      {/* ── Main Content Area ────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* ── Sidebar Navigation ─────────────────────────────────── */}
        <motion.div 
          initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay: 0.2 }}
          className="w-full md:w-64 shrink-0 flex flex-col gap-2"
        >
          {[
            { id:'apps', label:'My Portfolio', icon: LayoutDashboard },
            { id:'upload', label:'Publish New App', icon: UploadCloud },
            { id:'analytics', label:'Analytics & Reviews', icon: BarChart2 }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-3 px-5 py-4 rounded-xl text-[15px] font-semibold transition-all duration-300 ${
                tab === t.id 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[inset_4px_0_0_var(--primary)]' 
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <t.icon size={18} className={tab === t.id ? 'text-blue-400' : 'text-zinc-500'} />
              {t.label}
            </button>
          ))}
        </motion.div>

        {/* ── Panels ───────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 relative">
          <AnimatePresence mode="wait">

            {/* My Apps */}
            {tab==='apps' && (
              <motion.div key="apps" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }} transition={{ duration: 0.2 }}>
                {loading ? (
                  <div className="flex justify-center items-center py-32">
                    <Loader2 size={32} className="text-blue-500 animate-spin" />
                  </div>
                ) : myApps.length === 0 ? (
                  <div className="glass-card flex flex-col items-center justify-center py-24 px-8 text-center border-dashed">
                    <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mb-6">
                      <Package size={32} className="text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">No apps published yet</h3>
                    <p className="text-zinc-400 max-w-md mx-auto mb-8">
                      Your portfolio is empty. Publish your first application and reach thousands of users on AppVerse.
                    </p>
                    <button className="btn-primary" onClick={() => setTab('upload')}>
                      <Plus size={18} /> Publish first app
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {myApps.map((a,i) => (
                      <motion.div
                        key={a.id}
                        initial={{ opacity:0, y:15 }} animate={{ opacity:1, y:0 }}
                        transition={{ delay: i*0.05 }}
                        className="glass-card flex flex-col p-6 group hover:border-blue-500/30"
                      >
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`${getGradient(a.id)} shrink-0 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105`}
                            style={{ width:56, height:56, borderRadius:16, fontSize:28 }}>
                            {getCategoryIcon(a.category)}
                          </div>
                          <div className="flex-1 min-w-0 pt-1">
                            <h3 className="font-bold text-lg text-white truncate">{a.name}</h3>
                            <p className="text-[13px] text-zinc-400 font-medium">
                              {a.category} &nbsp;·&nbsp; v{a.version}
                            </p>
                          </div>
                          <span className="badge-green shrink-0 mt-1">Live</span>
                        </div>
                        <p className="text-[14px] text-zinc-400 leading-relaxed mb-6 line-clamp-2 flex-1">
                          {a.description}
                        </p>
                        <div className="flex items-center justify-between text-[13px] font-medium pt-4 border-t border-white/10">
                          <span className="flex items-center gap-1.5 text-zinc-400"><Download size={14}/> {(a.downloadCount||0).toLocaleString()}</span>
                          <span className="flex items-center gap-1.5 text-yellow-500"><Star size={14} className="fill-current"/> 4.7</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Analytics Tab */}
            {tab==='analytics' && (
              <motion.div key="analytics" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                <div className="glass-card p-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                      <BarChart2 size={24} className="text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">App Analytics</h2>
                      <p className="text-zinc-400">Compare performance and user sentiment</p>
                    </div>
                  </div>

                  {myApps.length === 0 ? (
                    <div className="text-center py-12 border border-white/5 border-dashed rounded-xl">
                      <p className="text-zinc-400">No data to display. Publish an app first.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-6">
                      {myApps.sort((a,b) => (b.downloadCount||0) - (a.downloadCount||0)).map(a => {
                        const maxDl = Math.max(...myApps.map(x => x.downloadCount||0), 1);
                        const pct = Math.round(((a.downloadCount||0) / maxDl) * 100);
                        return (
                          <div key={a.id} className="flex items-center gap-6">
                            <div className="w-40 text-[14px] font-semibold text-white truncate">
                              {a.name}
                            </div>
                            <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden shadow-inner">
                              <motion.div
                                initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:1, ease:'easeOut' }}
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                              />
                            </div>
                            <div className="w-20 text-right text-[14px] font-bold text-zinc-300">
                              {(a.downloadCount||0).toLocaleString()}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {myApps.length > 0 && (
                    <div className="mt-12 pt-8 border-t border-white/10">
                      <h3 className="text-xl font-bold text-white mb-6">Reviews & Sentiment</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {myApps.map(a => {
                          const revs = myReviews[a.id] || [];
                          const pos = revs.filter(r => r.sentiment === 'POSITIVE').length;
                          const neu = revs.filter(r => r.sentiment === 'NEUTRAL').length;
                          const neg = revs.filter(r => r.sentiment === 'NEGATIVE').length;
                          const tot = pos + neu + neg || 1;
                          return (
                            <div key={'rev'+a.id} className="bg-white/5 rounded-xl p-5 border border-white/5">
                              <h4 className="font-bold text-white mb-4 flex items-center justify-between">
                                {a.name}
                                <span className="text-xs font-semibold text-zinc-500 bg-black/20 px-2 py-1 rounded-md">{revs.length} reviews</span>
                              </h4>
                              
                              {/* Donut bar */}
                              <div className="flex h-2 rounded-full overflow-hidden mb-6 shadow-inner">
                                <div style={{ width:`${pos/tot*100}%` }} className="bg-emerald-500" />
                                <div style={{ width:`${neu/tot*100}%` }} className="bg-zinc-500" />
                                <div style={{ width:`${neg/tot*100}%` }} className="bg-red-500" />
                              </div>
                              
                              {/* List */}
                              <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                                {revs.length === 0 ? <p className="text-sm text-zinc-500 text-center py-4">No reviews yet.</p> : revs.map(r => (
                                  <div key={r.id} className="p-4 bg-black/20 rounded-lg border border-white/5">
                                    <div className="flex items-center flex-wrap gap-2 mb-2">
                                      <span className="text-sm font-bold text-white">{r.userName}</span>
                                      <span className="text-xs font-bold text-yellow-500 bg-yellow-500/10 px-1.5 py-0.5 rounded">{r.rating}★</span>
                                      {r.sentiment === 'POSITIVE' && <span className="badge-green">Positive</span>}
                                      {r.sentiment === 'NEGATIVE' && <span className="text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full border border-red-500/20">Negative</span>}
                                      {r.isFake && <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/20">Fake Detected</span>}
                                    </div>
                                    <p className="text-sm text-zinc-400">{r.reviewText}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Publish form */}
            {tab==='upload' && (
              <motion.div key="upload" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                <div className="glass-card max-w-2xl p-8 md:p-10">
                  {/* Section header */}
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                      <UploadCloud size={24} className="text-blue-400" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">Publish Application</h2>
                      <p className="text-zinc-400">Fill in the details below to list your app on the marketplace.</p>
                    </div>
                  </div>

                  <form onSubmit={submit} className="flex flex-col gap-6">
                    {/* Name */}
                    <div>
                      <label className="block text-[14px] font-semibold text-zinc-300 mb-2">
                        Application Name <span className="text-red-400">*</span>
                      </label>
                      <input value={form.name} onChange={ch('name')} required placeholder="e.g. TaskFlow Pro" />
                    </div>

                    {/* Category + Version */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[14px] font-semibold text-zinc-300 mb-2">Category</label>
                        <select value={form.category} onChange={ch('category')}>
                          {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[14px] font-semibold text-zinc-300 mb-2">Version</label>
                        <input value={form.version} onChange={ch('version')} required placeholder="1.0.0" />
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-[14px] font-semibold text-zinc-300 mb-2">
                        Description <span className="text-red-400">*</span>
                      </label>
                      <textarea value={form.description} onChange={ch('description')} required rows={4}
                        placeholder="Describe what your app does, its key features, and who it's for…" />
                    </div>

                    {/* Release Notes */}
                    <div>
                      <label className="block text-[14px] font-semibold text-zinc-300 mb-2">
                        Release Notes
                      </label>
                      <textarea value={form.releaseNotes} onChange={ch('releaseNotes')} rows={3}
                        placeholder="What's new in this version?" />
                    </div>

                    {/* Live preview */}
                    <AnimatePresence>
                      {form.name.trim() && (
                        <motion.div
                          initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }} exit={{ opacity:0, height:0 }}
                          className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-5 overflow-hidden mt-2"
                        >
                          <p className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-4">Live Preview</p>
                          <div className="flex items-center gap-4">
                            <div className={`${getGradient(1)} flex items-center justify-center w-14 h-14 rounded-2xl text-2xl shadow-lg shrink-0`}>
                              {getCategoryIcon(form.category)}
                            </div>
                            <div>
                              <p className="text-lg font-bold text-white">{form.name}</p>
                              <p className="text-sm font-medium text-zinc-400">
                                {form.category} &nbsp;·&nbsp; v{form.version}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="submit" whileTap={{ scale:0.98 }} disabled={saving}
                      className="btn-primary w-full py-4 text-[16px] mt-4"
                      style={{ opacity: saving ? 0.7 : 1 }}
                    >
                      {saving
                        ? <><Loader2 size={18} className="animate-spin" /> Publishing to Marketplace…</>
                        : <><UploadCloud size={18} /> Publish Application</>
                      }
                    </motion.button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default DeveloperDashboard;
