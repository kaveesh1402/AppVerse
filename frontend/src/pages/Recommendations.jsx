import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Sparkles, TrendingUp, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import api from '../services/api';
import AppCard from '../components/AppCard';

const CATEGORY_ICONS = {
  'Productivity':'📋', 'Design':'🎨', 'Developer Tools':'⚙️',
  'Finance':'💰', 'Education':'📚', 'Health & Fitness':'💪',
  'Entertainment':'🎬', 'Security':'🔒', 'Weather':'🌤️',
  'Media':'🎵', 'Games':'🎮',
};

const ALL_PREFS = [
  'Productivity', 'Design', 'Developer Tools', 'Finance', 'Education',
  'Health & Fitness', 'Entertainment', 'Security', 'Weather', 'Media', 'Games',
];

/* ─── Recommendation chip ───────────────────────────────────────────── */
const CatChip = ({ cat, index }) => (
  <motion.div
    initial={{ opacity:0, scale:0.95, y: 10 }} animate={{ opacity:1, scale:1, y: 0 }}
    transition={{ delay: index*0.1, duration: 0.4 }}
    className="glass-card group overflow-hidden relative cursor-default"
    style={{ padding:'24px', textAlign:'center' }}
    whileHover={{ y:-4, boxShadow: '0 15px 35px rgba(168,85,247,0.15)' }}
  >
    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    <div className="relative z-10 flex flex-col items-center">
      <div className="text-5xl mb-4 filter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
        {CATEGORY_ICONS[cat.trim()] ?? '📱'}
      </div>
      <p className="text-[16px] font-bold text-white mb-2">{cat.trim()}</p>
      <p className="text-[11px] font-bold text-purple-400 uppercase tracking-wider bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
        AI Match
      </p>
    </div>
  </motion.div>
);

/* ─── Recommendations Page ──────────────────────────────────────────── */
const Recommendations = () => {
  const [selected, setSelected]   = useState([]);
  const [custom, setCustom]       = useState('');
  const [recs, setRecs]           = useState([]);
  const [recCats, setRecCats]     = useState([]);
  const [apps, setApps]           = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [appsLoading, setAppsLoading] = useState(true);

  useEffect(() => {
    api.get('/apps/public/all')
      .then(r => setApps(r.data))
      .catch(() => {})
      .finally(() => setAppsLoading(false));
  }, []);

  const togglePref = cat => {
    setSelected(s =>
      s.includes(cat) ? s.filter(c => c !== cat) : [...s, cat]
    );
  };

  const getRecommendations = async () => {
    const prefs = selected.length > 0
      ? selected.join(', ')
      : custom.trim() || 'general productivity';

    setLoading(true);
    setRecCats([]);
    setFilteredApps([]);
    try {
      const res = await api.get(`/recommendations/user?preferences=${encodeURIComponent(prefs)}`);
      const raw = res.data.recommendations || '';
      const cats = raw.split(',').map(c => c.trim()).filter(Boolean);
      setRecCats(cats);
      setRecs(raw);

      // Filter apps matching the recommended categories
      const matched = apps.filter(a =>
        cats.some(c => a.category?.toLowerCase().includes(c.toLowerCase()) ||
                       c.toLowerCase().includes(a.category?.toLowerCase()))
      );
      setFilteredApps(matched.slice(0, 9));
    } catch {
      setRecCats([]);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 pb-32">

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
        className="pt-24 pb-16 text-center relative"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-purple-500/20 blur-[120px] rounded-full pointer-events-none" />

        <motion.div
          initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
          transition={{ delay:0.1 }}
          className="inline-flex items-center gap-2 mb-8 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5"
        >
          <Zap size={14} className="text-purple-400 fill-purple-400" />
          <span className="text-sm font-semibold text-purple-400 tracking-wide">Gemini AI Recommendation Engine</span>
        </motion.div>

        <h1 className="hero-title mb-6 mx-auto max-w-4xl">
          <span className="text-white">Discover Your </span>
          <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Perfect Apps</span>
        </h1>
        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto font-medium leading-relaxed">
          Tell us what you're into — Gemini AI will analyze your preferences and curate the perfect application stack for you.
        </p>
      </motion.div>

      {/* ── Preference picker ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
        className="glass-card p-8 md:p-10 mb-12 relative overflow-hidden"
      >
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
        
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 relative z-10">
          <Sparkles size={20} className="text-purple-400" />
          Select Your Interests
        </h3>
        
        <div className="flex flex-wrap gap-3 mb-8 relative z-10">
          {ALL_PREFS.map(cat => (
            <motion.button
              key={cat} whileTap={{ scale:0.95 }}
              onClick={() => togglePref(cat)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all duration-300 border ${
                selected.includes(cat)
                  ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white border-transparent shadow-[0_0_20px_rgba(168,85,247,0.4)]'
                  : 'bg-white/5 text-zinc-400 border-white/10 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="text-lg">{CATEGORY_ICONS[cat]}</span>
              {cat}
            </motion.button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center relative z-10">
          <span className="text-sm font-bold uppercase tracking-wider text-zinc-500 whitespace-nowrap">Or Describe Needs:</span>
          <div className="relative w-full">
            <input
              type="text"
              placeholder="e.g. I need tools for building software and managing remote teams..."
              value={custom}
              onChange={e => setCustom(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && getRecommendations()}
              className="w-full bg-black/30 border border-white/10 rounded-xl px-5 py-4 text-[15px] text-white focus:outline-none focus:border-purple-500/50 transition-colors shadow-inner"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 hidden md:block">
              <kbd className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Enter</kbd>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-8 relative z-10">
          <motion.button
            whileTap={{ scale:0.97 }}
            onClick={getRecommendations}
            disabled={loading}
            className="px-8 py-4 rounded-xl font-bold text-[16px] text-white bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] border border-purple-400/50 transition-all duration-300"
            style={{ opacity: loading ? 0.7 : 1, minWidth: 280 }}
          >
            {loading
              ? <><div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Analyzing Profile…</>
              : <><Sparkles size={20} /> Generate Curated Stack</>
            }
          </motion.button>
        </div>
      </motion.div>

      {/* ── AI Results ─────────────────────────────────────────── */}
      <AnimatePresence>
        {recCats.length > 0 && (
          <motion.div
            key="results"
            initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Category chips */}
            <div className="mb-16">
              <div className="flex flex-col items-center justify-center text-center mb-10">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(168,85,247,0.2)]">
                  <Sparkles size={32} className="text-purple-400" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">Gemini Analyzed Categories</h2>
                <p className="text-zinc-400 font-medium">Based on your preferences, these categories match your profile best.</p>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {recCats.map((cat, i) => <CatChip key={cat} cat={cat} index={i} />)}
              </div>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-16" />

            {/* Matching apps */}
            {filteredApps.length > 0 && (
              <div className="mb-16">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <ChevronRight size={24} className="text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      Your Curated App Stack
                      <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-zinc-400">
                        {filteredApps.length}
                      </span>
                    </h2>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredApps.map((a, i) => <AppCard key={a.id} app={a} index={i} />)}
                </div>
              </div>
            )}

            {filteredApps.length === 0 && !appsLoading && (
              <div className="glass-card p-16 text-center border-dashed">
                <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mx-auto mb-6">
                  <span className="text-4xl opacity-50">🔍</span>
                </div>
                <p className="text-2xl font-bold text-white mb-3">No matching apps found</p>
                <p className="text-zinc-400 text-[15px] max-w-md mx-auto">
                  We don't have any apps in these exact categories right now. Check back soon as our developers are always adding more!
                </p>
              </div>
            )}

            {/* Try again */}
            <div className="text-center mt-12">
              <button
                onClick={getRecommendations}
                className="px-6 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all duration-300 flex items-center gap-3 mx-auto"
              >
                <RefreshCw size={16} /> Regenerate Stack
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Recommendations;
