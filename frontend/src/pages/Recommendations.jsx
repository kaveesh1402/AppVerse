import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Sparkles, TrendingUp, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import appService from '../services/appService';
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
    initial={{ opacity: 0, scale: 0.95, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ delay: index * 0.08, duration: 0.3 }}
    className="bg-[#121821] rounded-xl border border-[#202a37] p-5 text-center relative cursor-default"
    whileHover={{ y: -2 }}
  >
    <div className="relative z-10 flex flex-col items-center">
      <div className="text-4xl mb-3 select-none">
        {CATEGORY_ICONS[cat.trim()] ?? '📱'}
      </div>
      <p className="text-[15px] font-bold text-[#FFFFFF] mb-2 truncate w-full">{cat.trim()}</p>
      <span className="text-[10px] font-bold text-[#81c995] uppercase tracking-wider bg-[#1c3524] px-2.5 py-1 rounded-full border border-[#244a31] inline-block">
        AI Match
      </span>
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
    appService.getAllApps()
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
      const res = await appService.getRecommendations(prefs);
      // New backend returns { recommendedCategories: [], recommendedApps: [] }
      const cats = res.data.recommendedCategories || [];
      const recommended = res.data.recommendedApps || [];
      setRecCats(cats);
      setRecs(cats.join(', '));
      // Use backend-provided apps, fallback to client filter
      if (recommended.length > 0) {
        setFilteredApps(recommended.slice(0, 9));
      } else {
        const matched = apps.filter(a =>
          cats.some(c => a.category?.toLowerCase().includes(c.toLowerCase()) ||
                         c.toLowerCase().includes(a.category?.toLowerCase()))
        );
        setFilteredApps(matched.slice(0, 9));
      }
    } catch {
      setRecCats([]);
    } finally { setLoading(false); }
  };

  return (
    <div className="global-container pb-32 animate-fade-in">

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="pt-6 pb-10 text-center relative"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-[var(--primary)]/5 blur-[120px] rounded-full pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 mb-8 bg-[#1c3524] border border-[#244a31] rounded-full px-4 py-1.5"
        >
          <Zap size={14} className="text-[#81c995] fill-[#81c995]" />
          <span className="text-sm font-semibold text-[#81c995] tracking-wide">Gemini AI Recommendation Engine</span>
        </motion.div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 mx-auto max-w-4xl leading-tight">
          <span className="text-[#f1f3f4]">Discover Your </span>
          <span className="text-[var(--primary)]">Perfect Apps</span>
        </h1>
        <p className="text-lg md:text-xl text-[#9aa0a6] max-w-2xl mx-auto font-medium leading-relaxed">
          Tell us what you're into — Gemini AI will analyze your preferences and curate the perfect application stack for you.
        </p>
      </motion.div>

      {/* ── Preference picker ─────────────────────────────────── */}
      <div className="flex flex-col gap-8 mb-16 relative z-10">
        <h3 className="text-lg font-bold text-[#FFFFFF] flex items-center gap-2">
          <Sparkles size={18} className="text-[var(--primary)]" />
          Select Your Interests
        </h3>
        
        <div className="flex flex-wrap gap-2.5">
          {ALL_PREFS.map(cat => (
            <button
              key={cat}
              onClick={() => togglePref(cat)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-colors border cursor-pointer ${
                selected.includes(cat)
                  ? 'bg-[var(--primary)] text-[#0f1214] border-[var(--primary)]'
                  : 'bg-[#121821] text-[#9AA4B2] border-[#202a37] hover:bg-[#1c2431] hover:text-[#FFFFFF]'
              }`}
            >
              <span className="text-base select-none">{CATEGORY_ICONS[cat]}</span>
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 items-center min-w-0">
          <span className="text-sm font-bold uppercase tracking-wider text-[#9AA4B2] whitespace-nowrap">Or Describe Needs:</span>
          <div className="relative w-full min-w-0">
            <input
              type="text"
              placeholder="e.g. I need tools for building software and managing remote teams..."
              value={custom}
              onChange={e => setCustom(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && getRecommendations()}
              className="w-full bg-[#121821] hover:bg-[#1c2431] focus:bg-[#121821] text-[#FFFFFF] border border-[#202a37] focus:border-[#2e3c4e] rounded-lg px-4 py-3 text-sm outline-none transition-colors min-w-0 placeholder-[#9AA4B2]/40"
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 hidden md:block">
              <kbd className="px-1.5 py-0.5 rounded bg-[#0B0F14] border border-[#202a37] text-[9px] font-bold text-[#9AA4B2] uppercase tracking-wider">Enter</kbd>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <button
            onClick={getRecommendations}
            disabled={loading}
            className="px-6 py-3 rounded-lg font-semibold text-sm text-[#0f1214] bg-[var(--primary)] hover:bg-[var(--primary-h)] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            style={{ minWidth: 200 }}
          >
            {loading
              ? <><div className="w-4 h-4 rounded-full border-2 border-[#0f1214]/30 border-t-[#0f1214] animate-spin" /> Analyzing...</>
              : <><Sparkles size={16} /> Generate Curated Stack</>
            }
          </button>
        </div>
      </div>

      {/* ── AI Results ─────────────────────────────────────────── */}
      <AnimatePresence>
        {recCats.length > 0 && (
          <motion.div
            key="results"
            initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Category chips */}
            <div className="mb-16 min-w-0">
              <div className="flex flex-col items-center justify-center text-center mb-10 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-[#1c3524] border border-[#244a31] flex items-center justify-center mb-4">
                  <Sparkles size={32} className="text-[#81c995]" />
                </div>
                <h2 className="text-3xl font-bold text-[#FFFFFF] mb-2 min-w-0">Gemini Analyzed Categories</h2>
                <p className="text-[#9AA4B2] font-medium min-w-0">Based on your preferences, these categories match your profile best.</p>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
                {recCats.map((cat, i) => <CatChip key={cat} cat={cat} index={i} />)}
              </div>
            </div>

            <div className="w-full h-px bg-[#202a37] my-16" />

            {/* Matching apps */}
            {filteredApps.length > 0 && (
              <div className="mb-16 min-w-0">
                <div className="flex items-center gap-4 mb-10 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-[#1c3524] border border-[#244a31] flex items-center justify-center shrink-0">
                    <ChevronRight size={24} className="text-[#81c995]" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-2xl font-bold text-[#FFFFFF] flex items-center gap-3 min-w-0">
                      Your Curated App Stack
                      <span className="px-3 py-1 rounded-full bg-[#121821] border border-[#202a37] text-sm font-medium text-[#9AA4B2] shrink-0">
                        {filteredApps.length}
                      </span>
                    </h2>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {filteredApps.map((a, i) => <AppCard key={a.id} app={a} index={i} />)}
                </div>
              </div>
            )}

            {filteredApps.length === 0 && !appsLoading && (
              <div className="text-center py-20 min-w-0">
                <div className="w-16 h-16 rounded-full bg-[#121821] border border-[#202a37] flex items-center justify-center mx-auto mb-4 text-[#9AA4B2]">
                  <Search size={24} />
                </div>
                <p className="text-lg font-bold text-[#FFFFFF] mb-1">No matching apps found</p>
                <p className="text-[#9AA4B2] text-sm max-w-md mx-auto">
                  We don't have any apps in these exact categories right now. Check back soon!
                </p>
              </div>
            )}

            {/* Try again */}
            <div className="text-center mt-12">
              <button
                onClick={getRecommendations}
                className="px-6 py-3 rounded-full bg-[#121821] hover:bg-[#1c2431] border border-[#202a37] text-[#FFFFFF] font-bold transition-all duration-300 flex items-center gap-3 mx-auto cursor-pointer"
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
