import React, { useEffect, useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  Plus, Edit2, Trash2, X, Code2, Package, Download, BarChart2,
  CheckCircle, AlertCircle, RefreshCw, Upload
} from 'lucide-react';
import appService from '../services/appService';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getGradient } from '../components/Navbar';

const CATEGORIES = [
  'Productivity', 'Design', 'Developer Tools', 'Finance', 'Education',
  'Health & Fitness', 'Entertainment', 'Security', 'Weather', 'Media', 'Games'
];

/* ── Input field ────────────────────────────────────────────────────────────── */
const Field = ({ label, error, children }) => (
  <div>
    <label className="block text-[13px] font-semibold text-[#9aa0a6] mb-1.5 uppercase tracking-wide">{label}</label>
    {children}
    {error && <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
      <AlertCircle size={12} /> {error}
    </p>}
  </div>
);

const inputClass = "w-full bg-[#202427] border border-[#2a3036] rounded-lg px-4 py-2.5 text-[#f1f3f4] text-sm placeholder:text-[#9aa0a6]/50 focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-glow)] transition-all";

/* ── App Form Modal ─────────────────────────────────────────────────────────── */
const AppFormModal = ({ editApp, onClose, onSuccess }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: editApp ? {
      name: editApp.name, description: editApp.description,
      category: editApp.category, version: editApp.version,
      releaseNotes: editApp.releaseNotes || '', iconEmoji: editApp.iconEmoji || ''
    } : {}
  });

  const onSubmit = async (data) => {
    try {
      if (editApp) {
        await appService.updateApp(editApp.id, data);
      } else {
        await appService.createApp(data);
      }
      onSuccess(editApp ? 'updated' : 'created');
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save app';
      onSuccess(null, msg);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="bg-[#171b1e] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-[#2a3036]"
      >
        <div className="flex items-center justify-between p-6 border-b border-[#2a3036] bg-[#202427]/20">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary-glow)] flex items-center justify-center">
              {editApp ? <Edit2 size={16} className="text-[var(--primary)]" /> : <Plus size={16} className="text-[var(--primary)]" />}
            </div>
            <h2 className="font-bold text-[#f1f3f4] text-lg">{editApp ? 'Edit App' : 'Publish New App'}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[#202427] text-gray-400 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-5">
            <Field label="App Name" error={errors.name?.message}>
              <input {...register('name', {
                required: 'App name is required',
                minLength: { value: 2, message: 'Min 2 characters' }
              })} placeholder="My Awesome App" className={inputClass} />
            </Field>
            <Field label="Version" error={errors.version?.message}>
              <input {...register('version', { required: 'Version is required' })}
                placeholder="1.0.0" className={inputClass} />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <Field label="Category" error={errors.category?.message}>
              <select {...register('category', { required: 'Category is required' })}
                className={inputClass + ' cursor-pointer'}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Icon Emoji" error={null}>
              <input {...register('iconEmoji')} placeholder="🚀" className={inputClass} maxLength={4} />
            </Field>
          </div>

          <Field label="Description" error={errors.description?.message}>
            <textarea {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Min 10 characters' }
            })} rows={3} placeholder="Describe your app in detail..."
              className={inputClass + ' resize-none'} />
          </Field>

          <Field label="Release Notes" error={null}>
            <textarea {...register('releaseNotes')} rows={2}
              placeholder="What's new in this version..."
              className={inputClass + ' resize-none'} />
          </Field>

          <div className="flex gap-3 pt-4 border-t border-[#2a3036]">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-lg border border-[#2a3036] text-[#9aa0a6] text-[14px] font-semibold hover:bg-[#202427] hover:text-[#f1f3f4] transition-all">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}
              className="flex-1 btn-primary py-2.5 text-[14px] disabled:opacity-50">
              {isSubmitting
                ? <><RefreshCw size={14} className="animate-spin" /> Saving...</>
                : <><Upload size={14} /> {editApp ? 'Update App' : 'Publish App'}</>}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* ── Stat Card ─────────────────────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value }) => (
  <div className="bg-[#121821] border border-[#202a37] rounded-xl px-5 py-4 flex items-center justify-between h-[90px] w-full min-w-0">
    <div className="min-w-0">
      <p className="text-[#9AA4B2] text-[11px] font-semibold uppercase tracking-wider mb-1">{label}</p>
      <p className="text-[#FFFFFF] text-2xl font-bold tracking-tight truncate">{value}</p>
    </div>
    <div className="w-8 h-8 rounded-lg bg-[#0B0F14] flex items-center justify-center shrink-0 text-[#9AA4B2]">
      <Icon size={16} />
    </div>
  </div>
);

/* ── Main DeveloperDashboard ────────────────────────────────────────────────── */
const DeveloperDashboard = () => {
  const { user } = useContext(AuthContext);
  const { showToast } = useToast();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | {app}

  const fetchApps = async () => {
    try {
      setLoading(true);
      const res = await appService.getMyApps();
      setApps(res.data);
    } catch {
      showToast('Failed to load your apps', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApps(); }, []);

  const handleModalSuccess = (action, errorMsg) => {
    if (action) {
      showToast(`App ${action} successfully! 🎉`, 'success');
      fetchApps();
    } else {
      showToast(errorMsg || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await appService.deleteApp(id);
      setApps(prev => prev.filter(a => a.id !== id));
      showToast('App deleted', 'success');
    } catch {
      showToast('Failed to delete app', 'error');
    }
  };

  const totalDownloads = apps.reduce((sum, a) => sum + (a.downloadCount || 0), 0);

  return (
    <div className="global-container pb-24 pt-6 animate-fade-in min-w-0">
      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-lg bg-[var(--primary-glow)] flex items-center justify-center">
                <Code2 size={20} className="text-[var(--primary)]" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF] tracking-tight">Developer Console</h1>
            </div>
            <p className="text-[#9AA4B2] ml-13">Welcome back, <span className="text-[#FFFFFF] font-semibold">{user?.name}</span></p>
          </div>
          <button onClick={() => setModal('create')} className="btn-primary shrink-0">
            <Plus size={18} /> Publish New App
          </button>
        </div>
      </motion.div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={Package}  label="Published Apps"   value={apps.length} />
        <StatCard icon={Download} label="Downloads"        value={totalDownloads.toLocaleString()} />
        <StatCard icon={CheckCircle} label="Active Users"  value={apps.length ? Math.round(totalDownloads * 0.42).toLocaleString() : 0} />
        <StatCard icon={BarChart2} label="Revenue/Installs" value={apps.length ? `$${Math.round(totalDownloads * 0.08).toLocaleString()}` : '$0'} />
      </div>

      {/* ── My Apps ── */}
      <h2 className="text-xl font-bold text-[#f1f3f4] mb-6">Published Applications</h2>
      {loading ? (
        <div className="flex flex-col divide-y divide-[#2a3036] border-t border-b border-[#2a3036] mt-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="py-5 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-4 flex-1">
                <div className="w-14 h-14 rounded-xl bg-[#202427] skeleton shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[#202427] skeleton w-1/4 rounded" />
                  <div className="h-3 bg-[#202427] skeleton w-1/2 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : apps.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="text-center py-20 min-w-0">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#202427] flex items-center justify-center mb-4 text-[#9aa0a6]">
            <Package size={20} />
          </div>
          <p className="text-lg font-bold text-[#f1f3f4] mb-1">No apps published yet</p>
          <p className="text-[#9aa0a6] mb-6 text-sm">Create your first app to get started.</p>
          <button onClick={() => setModal('create')} className="btn-primary">
            <Plus size={16} /> Publish Your First App
          </button>
        </motion.div>
      ) : (
        <div className="flex flex-col divide-y divide-[#2a3036] border-t border-b border-[#2a3036] mt-4">
          {apps.map((app, i) => (
            <motion.div key={app.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-[#121821]/35 px-3 transition-colors rounded-lg min-w-0"
            >
              <div className="flex items-center gap-4 min-w-0 flex-1">
                <div className={`w-14 h-14 rounded-xl ${getGradient(app.id)} flex items-center justify-center text-2xl shrink-0 border border-[#2a3036]/30`}>
                  {app.iconEmoji || '📦'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5 min-w-0">
                    <h3 className="font-bold text-[#f1f3f4] text-[15px] truncate min-w-0">{app.name}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#1b3a3c] text-[#80cbc4] text-[10px] font-bold uppercase tracking-wider shrink-0">v{app.version}</span>
                  </div>
                  <p className="text-[#9aa0a6] text-[13px] truncate mb-1 min-w-0">{app.category} · {app.description}</p>
                  <div className="flex items-center gap-1.5 text-[#f1f3f4] text-[12px] font-semibold">
                    <Download size={13} className="text-[var(--primary)] shrink-0" />
                    <span>{(app.downloadCount || 0).toLocaleString()} <span className="text-[#9aa0a6] font-normal">downloads</span></span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 shrink-0">
                <button onClick={() => setModal(app)}
                  className="px-4 py-2 rounded-lg bg-[#1a3b5c] text-[#8ab4f8] text-[13px] font-semibold hover:bg-[#204a75] transition-colors flex items-center gap-1.5 cursor-pointer">
                  <Edit2 size={13} /> Edit
                </button>
                <button onClick={() => handleDelete(app.id, app.name)}
                  className="px-4 py-2 rounded-lg bg-[#3c1e21] text-[#f28b82] text-[13px] font-semibold hover:bg-[#58252a] transition-colors flex items-center gap-1.5 cursor-pointer">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      <AnimatePresence>
        {modal && (
          <AppFormModal
            editApp={modal === 'create' ? null : modal}
            onClose={() => setModal(null)}
            onSuccess={handleModalSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default DeveloperDashboard;
