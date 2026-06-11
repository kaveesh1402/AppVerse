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
    initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }}
    transition={{ delay: index*0.1 }}
    className="card"
    style={{
      padding:'20px 24px', textAlign:'center', cursor:'default',
      background:'linear-gradient(135deg, rgba(10,132,255,.08), rgba(191,90,242,.06))',
      border:'1px solid rgba(10,132,255,.18)',
    }}
    whileHover={{ y:-3, transition:{ duration:0.15 } }}
  >
    <div style={{ fontSize:36, marginBottom:10 }}>
      {CATEGORY_ICONS[cat.trim()] ?? '📱'}
    </div>
    <p style={{ fontSize:14, fontWeight:700, color:'var(--text)', marginBottom:4 }}>{cat.trim()}</p>
    <p style={{ fontSize:11, color:'var(--blue-h)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.06em' }}>
      AI Recommended
    </p>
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
    <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 24px 80px' }}>

      {/* ── Header ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
        style={{ paddingTop:56, paddingBottom:48, textAlign:'center' }}
      >
        <motion.div
          initial={{ opacity:0, scale:0.85 }} animate={{ opacity:1, scale:1 }}
          transition={{ delay:0.1 }}
          className="inline-flex items-center gap-2 mb-6"
          style={{
            background:'rgba(191,90,242,.1)', border:'1px solid rgba(191,90,242,.22)',
            borderRadius:999, padding:'5px 16px', marginBottom:20,
          }}
        >
          <Zap size={11} style={{ color:'var(--purple)' }} />
          <span style={{ fontSize:12, fontWeight:600, color:'var(--purple)' }}>Gemini AI · Recommendation Engine</span>
        </motion.div>

        <h1 style={{ fontSize:'clamp(32px,5vw,56px)', fontWeight:800, letterSpacing:'-0.04em', marginBottom:12 }}>
          <span className="grad-white">Discover Your</span>{' '}
          <span className="grad-blue">Perfect Apps</span>
        </h1>
        <p style={{ fontSize:16, color:'var(--text-2)', maxWidth:520, margin:'0 auto' }}>
          Tell us what you're into — Gemini AI will find the perfect app categories for you.
        </p>
      </motion.div>

      {/* ── Preference picker ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.15 }}
        className="card" style={{ padding:'28px', marginBottom:24 }}
      >
        <p className="label-caps" style={{ marginBottom:16 }}>Select your interests</p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:20 }}>
          {ALL_PREFS.map(cat => (
            <motion.button
              key={cat} whileTap={{ scale:0.95 }}
              onClick={() => togglePref(cat)}
              className={`pill${selected.includes(cat) ? ' active' : ''}`}
            >
              {CATEGORY_ICONS[cat]} {cat}
            </motion.button>
          ))}
        </div>

        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <span style={{ fontSize:13, color:'var(--text-3)', whiteSpace:'nowrap' }}>or describe:</span>
          <input
            type="text"
            placeholder="e.g. I love building apps and managing my time…"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && getRecommendations()}
            style={{ padding:'10px 14px', flex:1 }}
          />
        </div>

        <div style={{ display:'flex', justifyContent:'flex-end', marginTop:20 }}>
          <motion.button
            whileTap={{ scale:0.97 }}
            onClick={getRecommendations}
            disabled={loading}
            className="btn-primary"
            style={{ display:'flex', alignItems:'center', gap:8, opacity: loading ? 0.65 : 1 }}
          >
            {loading
              ? <><Loader2 size={15} style={{ animation:'spin .8s linear infinite' }} /> Asking Gemini…</>
              : <><Sparkles size={15} /> Get AI Recommendations</>
            }
          </motion.button>
        </div>
      </motion.div>

      {/* ── AI Results ─────────────────────────────────────────── */}
      <AnimatePresence>
        {recCats.length > 0 && (
          <motion.div
            key="results"
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
          >
            {/* Category chips */}
            <div style={{ marginBottom:32 }}>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:16 }}>
                <Sparkles size={16} style={{ color:'var(--purple)' }} />
                <h2 className="section-title">Gemini Recommends</h2>
              </div>
              <div style={{
                display:'grid',
                gridTemplateColumns:`repeat(${recCats.length}, minmax(140px, 1fr))`,
                gap:12, maxWidth:600,
              }}>
                {recCats.map((cat, i) => <CatChip key={cat} cat={cat} index={i} />)}
              </div>
            </div>

            {/* Matching apps */}
            {filteredApps.length > 0 && (
              <div style={{ marginBottom:48 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20 }}>
                  <ChevronRight size={16} style={{ color:'var(--blue-h)' }} />
                  <h2 className="section-title">Apps You'll Love</h2>
                  <span style={{ fontSize:13, color:'var(--text-3)' }}>({filteredApps.length})</span>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:14 }}>
                  {filteredApps.map((a, i) => <AppCard key={a.id} app={a} index={i} />)}
                </div>
              </div>
            )}

            {filteredApps.length === 0 && !appsLoading && (
              <div className="card" style={{ padding:'40px', textAlign:'center', marginBottom:32 }}>
                <div style={{ fontSize:36, marginBottom:12 }}>🔍</div>
                <p style={{ color:'var(--text-2)', fontSize:14 }}>
                  No apps found for these categories yet. Check back soon as developers add more!
                </p>
              </div>
            )}

            {/* Try again */}
            <div style={{ textAlign:'center' }}>
              <button
                onClick={getRecommendations}
                className="btn-ghost"
                style={{ display:'inline-flex', alignItems:'center', gap:8 }}
              >
                <RefreshCw size={13} /> Refresh Recommendations
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </div>
  );
};

export default Recommendations;
