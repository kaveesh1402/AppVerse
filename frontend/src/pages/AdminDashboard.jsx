import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Package, Download, TrendingUp, Shield, DollarSign, MessageSquare, Trash2, Zap } from 'lucide-react';
import api from '../services/api';
import { getGradient, getCategoryIcon } from '../components/Navbar';

/* ─── Stat card ────────────────────────────────────────────────────── */
const Stat = ({ label, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay }}
    className="card"
    style={{ padding:'22px 24px', display:'flex', flexDirection:'column', gap:16 }}
  >
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
      <div style={{
        width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
        background:`${color}18`, border:`1px solid ${color}28`,
      }}>
        <Icon size={17} style={{ color }} />
      </div>
      <TrendingUp size={13} style={{ color:'var(--green)' }} />
    </div>
    <div>
      <p style={{ fontSize:26, fontWeight:800, letterSpacing:'-0.04em', color, marginBottom:4 }}>{value}</p>
      <p style={{ fontSize:13, color:'var(--text-2)' }}>{label}</p>
    </div>
  </motion.div>
);

/* ─── Admin Dashboard ──────────────────────────────────────────────── */
const AdminDashboard = () => {
  const [tab, setTab]         = useState('overview');
  const [apps, setApps]       = useState([]);
  const [users, setUsers]     = useState([]);
  const [stats, setStats]     = useState({ totalUsers:0, totalApps:0, totalDownloads:0, totalReviews:0, totalRevenue:0, trendingInsight:'', avgRating:0, reviewsPerApp:0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/dashboard/stats').catch(() => ({ data:{} })),
      api.get('/apps/public/all').catch(() => ({ data:[] })),
      api.get('/admin/users').catch(() => ({ data:[] })),
    ]).then(([sRes, aRes, uRes]) => {
      const a = aRes.data || [];
      setApps(a);
      setUsers(uRes.data || []);
      setStats({
        totalUsers:     sRes.data.totalUsers || 0,
        totalApps:      sRes.data.totalApps || 0,
        totalDownloads: sRes.data.totalDownloads || 0,
        totalReviews:   sRes.data.totalReviews || 0,
        totalRevenue:   sRes.data.totalRevenue || 0,
        trendingInsight:sRes.data.trendingInsight || '',
        avgRating:      sRes.data.avgRating || 0,
        reviewsPerApp:  sRes.data.reviewsPerApp || 0,
      });
    }).finally(() => setLoading(false));
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchData();
    } catch (e) {
      alert("Failed to delete user.");
    }
  };

  /* category download breakdown */
  const byCategory = Object.entries(
    apps.reduce((acc, a) => {
      acc[a.category] = (acc[a.category]||0) + (a.downloadCount||0);
      return acc;
    }, {})
  ).sort((a,b) => b[1]-a[1]).slice(0, 7);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px 80px' }}>

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} style={{ marginBottom:32 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
          <Shield size={20} style={{ color:'var(--blue-h)' }} />
          <h1 style={{ fontSize:26, fontWeight:700, letterSpacing:'-0.03em', color:'var(--text)' }}>
            Admin Dashboard
          </h1>
        </div>
        <p style={{ fontSize:14, color:'var(--text-2)', marginLeft:30 }}>
          Platform-wide analytics &amp; management
        </p>
      </motion.div>

      {/* ── Stats ───────────────────────────────────────────────── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:28 }}>
        <Stat label="Total Users"      value={stats.totalUsers}                  icon={Users}    color="var(--blue-h)"  delay={0}   />
        <Stat label="Published Apps"   value={stats.totalApps}                   icon={Package}  color="var(--purple)"  delay={0.05} />
        <Stat label="Downloads"        value={stats.totalDownloads.toLocaleString()} icon={Download} color="var(--green)"   delay={0.1} />
        <Stat label="Total Reviews"    value={stats.totalReviews.toLocaleString()}   icon={MessageSquare} color="var(--yellow)" delay={0.15} />
        <Stat label="Est. Revenue"     value={`$${stats.totalRevenue.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}`} icon={DollarSign} color="var(--orange)" delay={0.2} />
      </div>

      {/* ── Tab switcher ─────────────────────────────────────────── */}
      <div style={{
        display:'inline-flex', gap:4, padding:4,
        background:'var(--bg-card)', border:'1px solid var(--border)',
        borderRadius:'var(--r-sm)', marginBottom:28,
      }}>
        {[
          { id:'overview', label:'Platform Overview' },
          { id:'users', label:'User Management' }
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

      <AnimatePresence mode="wait">
        {tab === 'overview' && (
          <motion.div key="overview" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            {/* AI Trending Insight */}
            {stats.trendingInsight && (
              <div className="card" style={{ padding:'20px 24px', marginBottom:20, background:'linear-gradient(135deg, rgba(10,132,255,.05), rgba(191,90,242,.05))', border:'1px solid rgba(191,90,242,.2)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
                  <Zap size={16} style={{ color:'var(--purple)' }} />
                  <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text)' }}>AI Trending Insight</h3>
                </div>
                <p style={{ fontSize:14, color:'var(--text-2)', lineHeight:1.6 }}>{stats.trendingInsight}</p>
              </div>
            )}

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              <div className="card" style={{ padding:'24px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                  <MessageSquare size={18} style={{ color:'var(--yellow)' }} />
                  <h3 style={{ fontSize:15, fontWeight:700, color:'var(--text)' }}>User Engagement</h3>
                </div>
                <p style={{ fontSize:13, color:'var(--text-2)', marginBottom:16 }}>Overall app interaction metrics</p>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                  <span style={{ fontSize:14, color:'var(--text-2)' }}>Average Rating</span>
                  <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{stats.avgRating.toFixed(1)} ★</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between' }}>
                  <span style={{ fontSize:14, color:'var(--text-2)' }}>Reviews per App</span>
                  <span style={{ fontSize:14, fontWeight:600, color:'var(--text)' }}>{stats.reviewsPerApp.toFixed(1)}</span>
                </div>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:16, alignItems:'start' }}>
              {/* Category breakdown */}
              <div className="card" style={{ padding:'24px' }}>
                <h2 style={{ fontSize:15, fontWeight:700, color:'var(--text)', marginBottom:20 }}>
                  Downloads by Category
                </h2>
                <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                  {byCategory.map(([cat, count]) => {
                    const pct = stats.totalDownloads ? Math.round(count / stats.totalDownloads * 100) : 0;
                    return (
                      <div key={cat}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                          <span style={{ fontSize:13, color:'var(--text-2)' }}>{cat}</span>
                          <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{pct}%</span>
                        </div>
                        <div style={{ height:5, background:'rgba(255,255,255,.06)', borderRadius:999, overflow:'hidden' }}>
                          <motion.div
                            initial={{ width:0 }} animate={{ width:`${pct}%` }}
                            transition={{ duration:0.9, delay:0.2, ease:'easeOut' }}
                            style={{ height:'100%', borderRadius:999,
                              background:'linear-gradient(90deg, var(--blue), var(--blue-h))' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* App table */}
              <div className="card" style={{ overflow:'hidden' }}>
                <div style={{ display:'grid', gridTemplateColumns:'2fr 1.2fr 1fr 80px 70px', padding:'12px 20px', borderBottom:'1px solid var(--border)' }}>
                  {['App','Category','Developer','Downloads','Status'].map(h => (
                    <span key={h} className="label-caps" style={{ textAlign: h==='Downloads'||h==='Status' ? 'right' : 'left' }}>{h}</span>
                  ))}
                </div>
                <div>
                  {apps.map((a, i) => (
                    <motion.div key={a.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.04*i }}
                      style={{
                        display:'grid', gridTemplateColumns:'2fr 1.2fr 1fr 80px 70px',
                        padding:'13px 20px', alignItems:'center',
                        borderBottom: i < apps.length-1 ? '1px solid var(--border)' : 'none',
                        transition:'background .15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.02)'}
                      onMouseLeave={e => e.currentTarget.style.background='transparent'}
                    >
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <div className={`${getGradient(a.id)} flex items-center justify-center shrink-0`}
                          style={{ width:32, height:32, borderRadius:8, fontSize:16 }}>
                          {getCategoryIcon(a.category)}
                        </div>
                        <span style={{ fontSize:13, fontWeight:600, color:'var(--text)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {a.name}
                        </span>
                      </div>
                      <span style={{ fontSize:12, color:'var(--text-2)' }}>{a.category}</span>
                      <span style={{ fontSize:12, color:'var(--text-2)' }}>{a.developerName || '—'}</span>
                      <span style={{ fontSize:13, fontWeight:600, color:'var(--text)', textAlign:'right' }}>
                        {(a.downloadCount||0).toLocaleString()}
                      </span>
                      <div style={{ display:'flex', justifyContent:'flex-end' }}>
                        <span className="badge-green">Live</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'users' && (
          <motion.div key="users" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}>
            <div className="card" style={{ overflow:'hidden' }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr 1fr 80px', padding:'12px 20px', borderBottom:'1px solid var(--border)' }}>
                {['Name','Email','Role','Actions'].map(h => (
                  <span key={h} className="label-caps" style={{ textAlign: h==='Actions' ? 'right' : 'left' }}>{h}</span>
                ))}
              </div>
              <div>
                {users.map((u, i) => (
                  <motion.div key={u.id} initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.04*i }}
                    style={{
                      display:'grid', gridTemplateColumns:'1fr 2fr 1fr 80px',
                      padding:'13px 20px', alignItems:'center',
                      borderBottom: i < users.length-1 ? '1px solid var(--border)' : 'none',
                      transition:'background .15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,.02)'}
                    onMouseLeave={e => e.currentTarget.style.background='transparent'}
                  >
                    <span style={{ fontSize:13, fontWeight:600, color:'var(--text)' }}>{u.name}</span>
                    <span style={{ fontSize:13, color:'var(--text-2)' }}>{u.email}</span>
                    <span style={{ fontSize:12 }}>
                      <span style={{
                        padding:'2px 8px', borderRadius:999, fontWeight:600,
                        background: u.role === 'ADMIN' ? 'rgba(255,69,58,.1)' : u.role === 'DEVELOPER' ? 'rgba(191,90,242,.1)' : 'rgba(10,132,255,.1)',
                        color: u.role === 'ADMIN' ? 'var(--red)' : u.role === 'DEVELOPER' ? 'var(--purple)' : 'var(--blue-h)',
                        border: `1px solid ${u.role === 'ADMIN' ? 'rgba(255,69,58,.2)' : u.role === 'DEVELOPER' ? 'rgba(191,90,242,.2)' : 'rgba(10,132,255,.2)'}`
                      }}>
                        {u.role}
                      </span>
                    </span>
                    <div style={{ display:'flex', justifyContent:'flex-end' }}>
                      <button onClick={() => deleteUser(u.id)} style={{ background:'none', border:'none', color:'var(--red)', cursor:'pointer', padding:4, opacity:0.7 }} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=0.7}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
