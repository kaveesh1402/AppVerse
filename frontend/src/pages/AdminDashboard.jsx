import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Package, Download, Star, TrendingUp, Shield,
  Trash2, ToggleLeft, ToggleRight, AlertTriangle, Eye, X, ChevronDown
} from 'lucide-react';
import adminService from '../services/adminService';
import { useToast } from '../context/ToastContext';

/* ── Stat Card ─────────────────────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, showDivider, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3 }}
    className={`flex flex-col min-w-0 py-2 ${showDivider ? 'lg:border-r lg:border-[#2a3036] lg:pr-8' : ''}`}
  >
    <div className="flex items-center gap-2 mb-1">
      <Icon size={14} className="text-[#9aa0a6]" />
      <span className="text-[#9aa0a6] text-[11px] font-semibold uppercase tracking-wider">{label}</span>
    </div>
    <p className="text-[#f1f3f4] text-2xl font-bold tracking-tight">{value}</p>
  </motion.div>
);

/* ── Section Header ────────────────────────────────────────────────────────── */
const SectionHeader = ({ icon: Icon, title, count }) => (
  <div className="flex items-center gap-2 mb-6 min-w-0">
    <Icon size={18} className="text-[#9aa0a6] shrink-0" />
    <h2 className="text-lg font-bold text-[#f1f3f4] truncate min-w-0">{title}</h2>
    {count !== undefined && (
      <span className="text-[12px] text-[#9aa0a6] font-semibold shrink-0 ml-1">
        ({count})
      </span>
    )}
  </div>
);

/* ── Role Badge ────────────────────────────────────────────────────────────── */
const RoleBadge = ({ role }) => {
  const styles = {
    ADMIN:     { bg: '#3c1e21', border: '#4e2225', color: '#f28b82' },
    DEVELOPER: { bg: '#2d1f3d', border: '#4c2e68', color: '#c58af9' },
    USER:      { bg: '#1a3b5c', border: '#204a75', color: '#8ab4f8' },
  };
  const s = styles[role] || styles.USER;
  return (
    <span className="px-2.5 py-1 rounded-full text-xs font-bold tracking-wide"
      style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color }}>
      {role}
    </span>
  );
};

/* ── Confirm Dialog ────────────────────────────────────────────────────────── */
const ConfirmDialog = ({ message, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <motion.div
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-[#171b1e] rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-[#2a3036]"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-red-955/20 flex items-center justify-center">
          <AlertTriangle size={20} className="text-red-500" />
        </div>
        <h3 className="text-[#f1f3f4] font-bold text-lg">Confirm Action</h3>
      </div>
      <p className="text-[#9aa0a6] text-sm mb-6 leading-relaxed break-words">{message}</p>
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl border border-[#2a3036] text-[#9aa0a6] text-sm font-semibold hover:bg-[#202427] hover:text-[#f1f3f4] transition-colors">
          Cancel
        </button>
        <button onClick={onConfirm}
          className="flex-1 py-2.5 rounded-xl bg-[#3c1e21] border border-[#4e2225] text-[#f28b82] text-sm font-bold hover:bg-[#58252a] transition-colors">
          Confirm
        </button>
      </div>
    </motion.div>
  </div>
);

/* ── Main AdminDashboard ────────────────────────────────────────────────────── */
const AdminDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats]   = useState(null);
  const [users, setUsers]   = useState([]);
  const [apps,  setApps]    = useState([]);
  const [tab,   setTab]     = useState('overview');
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(null); // { action, id, label }

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, appsRes] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getAllUsers(),
        adminService.getAllApps(),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setApps(appsRes.data);
    } catch (err) {
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleDeleteUser = async (id) => {
    try {
      await adminService.deleteUser(id);
      setUsers(prev => prev.filter(u => u.id !== id));
      showToast('User deleted successfully', 'success');
    } catch { showToast('Failed to delete user', 'error'); }
  };

  const handleToggleUser = async (id) => {
    try {
      const res = await adminService.toggleUserStatus(id);
      setUsers(prev => prev.map(u => u.id === id ? res.data : u));
      showToast('User status updated', 'success');
    } catch { showToast('Failed to toggle user status', 'error'); }
  };

  const handleDeleteApp = async (id) => {
    try {
      await adminService.deleteApp(id);
      setApps(prev => prev.filter(a => a.id !== id));
      showToast('App deleted successfully', 'success');
    } catch { showToast('Failed to delete app', 'error'); }
  };

  const handleToggleApp = async (id) => {
    try {
      const res = await adminService.toggleAppStatus(id);
      setApps(prev => prev.map(a => a.id === id ? res.data : a));
      showToast('App status updated', 'success');
    } catch { showToast('Failed to toggle app status', 'error'); }
  };

  const askConfirm = (action, id, label) =>
    setConfirm({ action, id, label });

  const doConfirm = () => {
    const { action, id } = confirm;
    setConfirm(null);
    if (action === 'deleteUser') handleDeleteUser(id);
    if (action === 'deleteApp')  handleDeleteApp(id);
  };

  const tabs = [
    { key: 'overview', label: 'Overview', icon: TrendingUp },
    { key: 'users',    label: 'Users',    icon: Users },
    { key: 'apps',     label: 'Apps',     icon: Package },
  ];

  return (
    <div className="global-container pb-24 pt-6 animate-fade-in min-w-0">
      {/* ── Page Header ── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-red-955/20 flex items-center justify-center border border-red-900/60 shrink-0">
            <Shield size={20} className="text-red-400" />
          </div>
          <h1 className="text-3xl font-bold text-[#f1f3f4] tracking-tight">Admin Dashboard</h1>
        </div>
        <p className="text-[#9aa0a6] ml-13">Full control over users, apps, and marketplace analytics.</p>
      </motion.div>

      {/* ── Tabs ── */}
      <div className="flex gap-8 mb-8 border-b border-[#2a3036] w-full shrink-0 pb-px">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 pb-4 text-[14px] font-semibold transition-all duration-200 cursor-pointer relative ${
              tab === key
                ? 'text-[var(--primary)]'
                : 'text-[#9aa0a6] hover:text-[#f1f3f4]'
            }`}>
            <Icon size={16} /> {label}
            {tab === key && (
              <motion.div
                layoutId="adminActiveTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton rounded-2xl h-28 border border-[#2a3036] animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* ── Overview Tab ── */}
          {tab === 'overview' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 border-t border-b border-[#2a3036] py-6 mb-8">
                <StatCard icon={Users}    label="Total Users"      value={stats?.totalUsers ?? 0}      showDivider={true} delay={0} />
                <StatCard icon={Package}  label="Total Apps"       value={stats?.totalApps ?? 0}       showDivider={true} delay={0.05} />
                <StatCard icon={Download} label="Total Downloads"  value={stats?.totalDownloads ?? 0}  showDivider={true} delay={0.1} />
                <StatCard icon={Star}     label="Avg Rating"       value={stats?.avgRating ?? '—'}     showDivider={false} delay={0.15} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 border-b border-[#2a3036] pb-6 mb-10">
                <StatCard icon={TrendingUp} label="Total Revenue"  value={`$${stats?.totalRevenue ?? 0}`} showDivider={true} delay={0.2} />
                <StatCard icon={Star}       label="Total Reviews"  value={stats?.totalReviews ?? 0}         showDivider={true} delay={0.25} />
                <StatCard icon={AlertTriangle} label="Fake Reviews" value={stats?.fakeReviews ?? 0}         showDivider={false} delay={0.3} />
              </div>

              {stats?.trendingInsight && stats.trendingInsight !== 'API_KEY_MISSING' && stats.trendingInsight !== 'ERROR' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                  className="py-6 border-t border-b border-blue-900/30 mb-10 min-w-0"
                >
                  <div className="flex items-center gap-3 mb-3 min-w-0">
                    <h3 className="font-bold text-[#f1f3f4] min-w-0">AI Trending Insight</h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-blue-950/40 border border-blue-900/40 text-blue-400 font-bold uppercase tracking-wider shrink-0">
                      Powered by Gemini
                    </span>
                  </div>
                  <p className="text-[#9aa0a6] text-[14px] leading-relaxed break-words min-w-0">{stats.trendingInsight}</p>
                </motion.div>
              )}
              {/* Category Breakdown */}
              {stats?.categoryBreakdown && (
                <div className="mt-10 min-w-0">
                  <SectionHeader icon={Package} title="Downloads by Category" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-10 border-t border-b border-[#2a3036] py-6 min-w-0">
                    {Object.entries(stats.categoryBreakdown)
                      .sort((a, b) => b[1] - a[1])
                      .map(([cat, count], idx, arr) => (
                        <div key={cat} className={`flex flex-col min-w-0 ${idx < arr.length - 1 ? 'lg:border-r lg:border-[#2a3036] lg:pr-6' : ''}`} style={{ contentVisibility: 'auto' }}>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#9aa0a6] truncate mb-1 min-w-0">{cat}</span>
                          <p className="text-2xl font-bold text-[#f1f3f4] tracking-tight min-w-0">{count.toLocaleString()}</p>
                          <span className="text-[11px] text-[#5f6368] font-medium min-w-0">downloads</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ── Users Tab ── */}
          {tab === 'users' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <SectionHeader icon={Users} title="User Management" count={users.length} />
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#2a3036]">
                      {['ID', 'Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                        <th key={h} className="pb-4 text-xs font-bold text-[#9aa0a6] uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2a3036]">
                    {users.map((user, i) => (
                      <motion.tr key={user.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-[#202427]/30 transition-colors group"
                      >
                        <td className="py-4 pr-4 text-gray-500 text-[13px] font-mono">#{user.id}</td>
                        <td className="py-4 pr-4 font-bold text-[#f1f3f4] text-[14px]">{user.name}</td>
                        <td className="py-4 pr-4 text-[#9aa0a6] text-[14px]">{user.email}</td>
                        <td className="py-4 pr-4"><RoleBadge role={user.role} /></td>
                        <td className="py-4 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            user.isActive !== false
                              ? 'bg-[#1c3524] text-[#81c995] border border-[#244a31]'
                              : 'bg-[#202427] text-[#9aa0a6] border border-[#2a3036]'
                          }`}>
                            {user.isActive !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-[#9aa0a6] text-[13px]">
                          {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleToggleUser(user.id)}
                              title={user.isActive !== false ? 'Deactivate' : 'Activate'}
                              className="p-2 rounded-lg bg-[#202427] hover:bg-[#1a3b5c] text-[#9aa0a6] hover:text-[#8ab4f8] border border-[#2a3036]/50 transition-colors cursor-pointer">
                              {user.isActive !== false ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                            </button>
                            <button
                              onClick={() => askConfirm('deleteUser', user.id, user.name)}
                              className="p-2 rounded-lg bg-[#202427] hover:bg-[#3c1e21] text-[#9aa0a6] hover:text-[#f28b82] border border-[#2a3036]/50 transition-colors cursor-pointer">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ── Apps Tab ── */}
          {tab === 'apps' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
              <SectionHeader icon={Package} title="App Moderation" count={apps.length} />
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#2a3036]">
                      {['App', 'Category', 'Version', 'Downloads', 'Developer', 'Status', 'Actions'].map(h => (
                        <th key={h} className="pb-4 text-xs font-bold text-[#9aa0a6] uppercase tracking-wider">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2a3036]">
                    {apps.map((app, i) => (
                      <motion.tr key={app.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="hover:bg-[#202427]/30 transition-colors group"
                      >
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl bg-[#202427] p-1.5 rounded-lg border border-[#2a3036] shrink-0">{app.iconEmoji || '📦'}</span>
                            <span className="font-bold text-[#f1f3f4] text-[14px] truncate max-w-[150px]">{app.name}</span>
                          </div>
                        </td>
                        <td className="py-4 pr-4">
                          <span className="px-2.5 py-1 rounded-full bg-[#2d1f3d] border border-[#4c2e68] text-[#c58af9] text-[11px] font-bold uppercase tracking-wider">
                            {app.category}
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-[#9aa0a6] text-[13px] font-mono">{app.version}</td>
                        <td className="py-4 pr-4 text-[#f1f3f4] font-bold text-[14px]">
                          {(app.downloadCount || 0).toLocaleString()}
                        </td>
                        <td className="py-4 pr-4 text-[#9aa0a6] text-[14px] truncate max-w-[150px]">{app.developerName}</td>
                        <td className="py-4 pr-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                            app.isActive !== false
                              ? 'bg-[#1c3524] text-[#81c995] border border-[#244a31]'
                              : 'bg-[#202427] text-[#9aa0a6] border border-[#2a3036]'
                          }`}>
                            {app.isActive !== false ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td className="py-4 pr-4">
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleToggleApp(app.id)}
                              title={app.isActive !== false ? 'Hide' : 'Show'}
                              className="p-2 rounded-lg bg-[#202427] hover:bg-[#1a3b5c] text-[#9aa0a6] hover:text-[#8ab4f8] border border-[#2a3036]/50 transition-colors cursor-pointer">
                              {app.isActive !== false ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                            </button>
                            <button
                              onClick={() => askConfirm('deleteApp', app.id, app.name)}
                              className="p-2 rounded-lg bg-[#202427] hover:bg-[#3c1e21] text-[#9aa0a6] hover:text-[#f28b82] border border-[#2a3036]/50 transition-colors cursor-pointer">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* Confirm Dialog */}
      {confirm && (
        <ConfirmDialog
          message={`Are you sure you want to delete "${confirm.label}"? This action cannot be undone.`}
          onConfirm={doConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
