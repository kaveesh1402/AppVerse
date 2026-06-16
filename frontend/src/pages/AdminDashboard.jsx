import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Package, Download, TrendingUp, Shield, DollarSign, MessageSquare, Trash2, Zap, Search, Activity } from 'lucide-react';
import api from '../services/api';
import { getGradient, getCategoryIcon } from '../components/Navbar';

/* ─── Stat card ────────────────────────────────────────────────────── */
const Stat = ({ label, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay, duration: 0.5, ease: "easeOut" }}
    className="glass-card flex flex-col justify-between"
    style={{ padding: '24px' }}
    whileHover={{ y: -4, boxShadow: '0 12px 30px rgba(0,0,0,0.3)' }}
  >
    <div className="flex items-center justify-between mb-6">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center border" style={{ background: `${color}15`, borderColor: `${color}30` }}>
        <Icon size={22} style={{ color }} />
      </div>
      <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <TrendingUp size={12} />
        <span className="text-[11px] font-bold">+12%</span>
      </div>
    </div>
    <div>
      <p style={{ fontSize: 32, fontWeight: 800, color, letterSpacing: '-0.03em', lineHeight: 1, marginBottom: 8 }}>{value}</p>
      <p className="text-[14px] font-medium text-zinc-400">{label}</p>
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
    <div className="max-w-7xl mx-auto px-6 py-12 pb-32">

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Shield size={24} />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Admin Control
            </h1>
          </div>
          <p className="text-lg text-zinc-400 ml-14">
            Platform-wide analytics, user management, and security oversight.
          </p>
        </div>
      </motion.div>

      {/* ── Stats ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
        <Stat label="Total Users"      value={stats.totalUsers}                  icon={Users}    color="var(--blue-h)"  delay={0}   />
        <Stat label="Published Apps"   value={stats.totalApps}                   icon={Package}  color="var(--purple)"  delay={0.05} />
        <Stat label="Total Downloads"  value={stats.totalDownloads.toLocaleString()} icon={Download} color="var(--green)"   delay={0.1} />
        <Stat label="User Reviews"     value={stats.totalReviews.toLocaleString()}   icon={MessageSquare} color="var(--yellow)" delay={0.15} />
        <Stat label="Est. Revenue"     value={`$${stats.totalRevenue.toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2})}`} icon={DollarSign} color="var(--orange)" delay={0.2} />
      </div>

      {/* ── Main Content Layout ──────────────────────────────────── */}
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* ── Sidebar Navigation ─────────────────────────────────── */}
        <motion.div 
          initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay: 0.2 }}
          className="w-full md:w-64 shrink-0 flex flex-col gap-2"
        >
          {[
            { id:'overview', label:'Platform Overview', icon: Activity },
            { id:'users', label:'User Management', icon: Users }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-3 px-5 py-4 rounded-xl text-[15px] font-semibold transition-all duration-300 ${
                tab === t.id 
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[inset_4px_0_0_var(--purple)]' 
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white border border-transparent'
              }`}
            >
              <t.icon size={18} className={tab === t.id ? 'text-purple-400' : 'text-zinc-500'} />
              {t.label}
            </button>
          ))}
        </motion.div>

        {/* ── Panels ───────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {tab === 'overview' && (
              <motion.div key="overview" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                {/* AI Trending Insight */}
                {stats.trendingInsight && (
                  <div className="glass-card p-6 mb-6 border-purple-500/30 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400">
                          <Zap size={18} className="fill-purple-400" />
                        </div>
                        <h3 className="text-[16px] font-bold text-white tracking-wide">Gemini AI Insight</h3>
                      </div>
                      <p className="text-[15px] text-zinc-300 leading-relaxed">{stats.trendingInsight}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {/* User Engagement Card */}
                  <div className="glass-card p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-12 h-12 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                        <MessageSquare size={24} className="text-yellow-500" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white">User Engagement</h3>
                        <p className="text-sm text-zinc-400">Global interaction metrics</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-6">
                      <div className="flex items-center justify-between p-4 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-[15px] font-medium text-zinc-400">Platform Avg Rating</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[18px] font-bold text-white">{stats.avgRating.toFixed(1)}</span>
                          <span className="text-yellow-500">★</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 rounded-xl bg-black/20 border border-white/5">
                        <span className="text-[15px] font-medium text-zinc-400">Reviews per App</span>
                        <span className="text-[18px] font-bold text-white">{stats.reviewsPerApp.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Category breakdown */}
                  <div className="glass-card p-8">
                    <h3 className="text-xl font-bold text-white mb-6">Downloads by Category</h3>
                    <div className="flex flex-col gap-5">
                      {byCategory.map(([cat, count]) => {
                        const pct = stats.totalDownloads ? Math.round(count / stats.totalDownloads * 100) : 0;
                        return (
                          <div key={cat} className="group">
                            <div className="flex justify-between items-end mb-2">
                              <span className="text-[14px] font-medium text-zinc-300 group-hover:text-white transition-colors">{cat}</span>
                              <span className="text-[14px] font-bold text-blue-400">{pct}%</span>
                            </div>
                            <div className="h-2.5 bg-black/30 rounded-full overflow-hidden shadow-inner">
                              <motion.div
                                initial={{ width:0 }} animate={{ width:`${pct}%` }}
                                transition={{ duration:1, delay:0.2, ease:'easeOut' }}
                                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* App table */}
                <div className="glass-card overflow-hidden">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                    <h3 className="text-lg font-bold text-white">Global App Directory</h3>
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type="text" placeholder="Search apps..." className="bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 w-64" />
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-black/20 border-b border-white/10">
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Application</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Category</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Developer</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500 text-right">Downloads</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {apps.map((a, i) => (
                          <motion.tr 
                            key={a.id} 
                            initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.02*i }}
                            className="hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-4 px-6">
                              <div className="flex items-center gap-3">
                                <div className={`${getGradient(a.id)} flex items-center justify-center w-10 h-10 rounded-xl text-xl shadow-md shrink-0`}>
                                  {getCategoryIcon(a.category)}
                                </div>
                                <span className="font-bold text-[14px] text-white">{a.name}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-[13px] text-zinc-400 font-medium">{a.category}</td>
                            <td className="py-4 px-6 text-[13px] text-zinc-400">{a.developerName || '—'}</td>
                            <td className="py-4 px-6 text-[14px] font-bold text-white text-right">
                              {(a.downloadCount||0).toLocaleString()}
                            </td>
                            <td className="py-4 px-6 text-center">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
                              </span>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'users' && (
              <motion.div key="users" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                <div className="glass-card overflow-hidden">
                  <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                    <h3 className="text-lg font-bold text-white">System Users</h3>
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                      <input type="text" placeholder="Search users..." className="bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500/50 w-64" />
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-black/20 border-b border-white/10">
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Name</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Email</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500">Role</th>
                          <th className="py-4 px-6 text-[12px] font-bold uppercase tracking-wider text-zinc-500 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {users.map((u, i) => (
                          <motion.tr 
                            key={u.id} 
                            initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.02*i }}
                            className="hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-4 px-6 font-bold text-[14px] text-white">{u.name}</td>
                            <td className="py-4 px-6 text-[14px] text-zinc-400">{u.email}</td>
                            <td className="py-4 px-6">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${
                                u.role === 'ADMIN' 
                                  ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                                  : u.role === 'DEVELOPER' 
                                    ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' 
                                    : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              }`}>
                                {u.role}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button 
                                onClick={() => deleteUser(u.id)} 
                                className="p-2 rounded-lg text-zinc-500 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                                title="Delete User"
                              >
                                <Trash2 size={18} />
                              </button>
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
