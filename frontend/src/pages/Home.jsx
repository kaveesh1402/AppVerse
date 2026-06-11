import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, Zap, Star, ChevronRight } from 'lucide-react';
import api from '../services/api';
import AppCard from '../components/AppCard';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const CATS = ['All','Productivity','Design','Developer Tools','Finance','Education','Health & Fitness','Entertainment','Security','Weather','Media'];

/* ─── Featured Hero Card ──────────────────────────────────────────── */
const HeroCard = ({ app }) => {
  if (!app) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.1 }}
      className="relative overflow-hidden mb-14"
      style={{
        borderRadius: 'var(--r-xl)',
        border: '1px solid rgba(10,132,255,0.18)',
        background: 'linear-gradient(135deg, #0c1628 0%, #0a0812 55%, #160a28 100%)',
        minHeight: 220,
      }}
    >
      {/* ambient glows */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 80% at 20% 50%, rgba(10,132,255,.22) 0%, transparent 100%)' }} />
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 50% 60% at 85% 20%, rgba(191,90,242,.16) 0%, transparent 100%)' }} />

      <div className="relative flex items-center gap-7 p-8 md:p-10">
        {/* App icon */}
        <div
          className={`${getGradient(app.id)} shrink-0 flex items-center justify-center shadow-2xl`}
          style={{ width: 96, height: 96, borderRadius: 22, fontSize: 46 }}
        >
          {getCategoryIcon(app.category)}
        </div>

        {/* Text block */}
        <div className="flex-1 min-w-0">
          <p className="label-caps mb-3" style={{ color: 'rgba(64,156,255,.9)' }}>
            🔥 &nbsp;App of the week
          </p>
          <h2 className="font-bold text-white mb-2.5"
            style={{ fontSize: 'clamp(22px,4vw,32px)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
            {app.name}
          </h2>
          <p className="mb-6 leading-relaxed line-clamp-2"
            style={{ color: 'rgba(255,255,255,.55)', fontSize: 14, maxWidth: 480 }}>
            {app.description}
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            <motion.button whileTap={{ scale: 0.95 }} className="btn-primary" style={{ padding: '9px 22px', fontSize: 13 }}>
              Get · Free
            </motion.button>
            <div className="flex items-center gap-1.5">
              <Star size={13} fill="var(--yellow)" stroke="none" />
              <span className="text-[13px] font-semibold text-white">4.9</span>
              <span className="text-[12px]" style={{ color: 'rgba(255,255,255,.4)' }}>
                · {((app.downloadCount || 0) / 1000).toFixed(0)}K downloads
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

/* ─── Trending Row Item ────────────────────────────────────────────── */
const TrendRow = ({ app, rank, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="card flex items-center gap-4 cursor-pointer"
    style={{ padding: '14px 16px' }}
    whileHover={{ y: -2, transition: { duration: 0.15 } }}
  >
    <span
      className="font-black shrink-0 tabular-nums"
      style={{ fontSize: 20, color: 'var(--text-3)', width: 24, textAlign: 'right' }}
    >
      {rank}
    </span>
    <div
      className={`${getGradient(app.id)} shrink-0 flex items-center justify-center shadow`}
      style={{ width: 44, height: 44, borderRadius: 11, fontSize: 22 }}
    >
      {getCategoryIcon(app.category)}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-[14px] truncate" style={{ color: 'var(--text)' }}>{app.name}</p>
      <p className="text-[12px]" style={{ color: 'var(--text-2)' }}>{app.category}</p>
    </div>
    <ChevronRight size={15} style={{ color: 'var(--text-3)', shrink: 0 }} />
  </motion.div>
);

/* ─── Home Page ────────────────────────────────────────────────────── */
const Home = () => {
  const [apps, setApps]           = useState([]);
  const [filtered, setFiltered]   = useState([]);
  const [cat, setCat]             = useState('All');
  const [q, setQ]                 = useState('');
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    api.get('/apps/public/all')
      .then(r => { setApps(r.data); setFiltered(r.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let r = apps;
    if (cat !== 'All') r = r.filter(a => a.category === cat);
    if (q.trim())      r = r.filter(a =>
      a.name?.toLowerCase().includes(q.toLowerCase()) ||
      a.description?.toLowerCase().includes(q.toLowerCase())
    );
    setFiltered(r);
  }, [cat, q, apps]);

  const trending = [...apps].sort((a,b) => (b.downloadCount||0) - (a.downloadCount||0)).slice(0, 4);
  const featured = apps.find(a => a.name === 'StreamDeck Mobile') || apps[6];

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 80px' }}>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        style={{ paddingTop: 72, paddingBottom: 64, textAlign: 'center' }}
      >
        {/* AI badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="inline-flex items-center gap-2 mb-6"
          style={{
            background: 'rgba(10,132,255,.1)',
            border: '1px solid rgba(10,132,255,.22)',
            borderRadius: 999,
            padding: '5px 14px',
          }}
        >
          <Zap size={11} style={{ color: 'var(--blue-h)' }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--blue-h)' }}>Powered by Gemini AI</span>
        </motion.div>

        {/* Headline */}
        <h1 className="hero-title mb-5">
          <span className="grad-white">The future of </span>
          <span className="grad-blue">app discovery</span>
        </h1>

        {/* Subtext */}
        <p style={{ fontSize: 17, color: 'var(--text-2)', maxWidth: 480, margin: '0 auto 36px' }}>
          Discover, download, and deploy the world's most powerful apps — curated by Gemini AI.
        </p>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          style={{ position: 'relative', maxWidth: 480, margin: '0 auto' }}
        >
          <Search size={16} style={{
            position: 'absolute', left: 16, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--text-3)', pointerEvents: 'none'
          }} />
          <input
            type="text"
            placeholder="Search apps, categories, tools…"
            value={q}
            onChange={e => setQ(e.target.value)}
            style={{ paddingLeft: 44, paddingRight: 16, paddingTop: 14, paddingBottom: 14, fontSize: 14 }}
          />
        </motion.div>
      </motion.div>

      {/* ── Featured banner ───────────────────────────────────────── */}
      <HeroCard app={featured} />

      {/* ── Trending ──────────────────────────────────────────────── */}
      <section style={{ marginBottom: 52 }}>
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp size={18} style={{ color: 'var(--orange)' }} />
          <h2 className="section-title">Trending Now</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
          {trending.map((a,i) => <TrendRow key={a.id} app={a} rank={i+1} delay={i*0.07} />)}
        </div>
      </section>

      <hr className="divider" style={{ marginBottom: 44 }} />

      {/* ── Category filters ──────────────────────────────────────── */}
      <div className="no-scrollbar" style={{
        display: 'flex', gap: 8, overflowX: 'auto',
        paddingBottom: 4, marginBottom: 32,
      }}>
        {CATS.map(c => (
          <motion.button
            key={c}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCat(c)}
            className={`pill${cat === c ? ' active' : ''}`}
          >
            {c === 'All' ? '✦ All' : c}
          </motion.button>
        ))}
      </div>

      {/* ── App grid ──────────────────────────────────────────────── */}
      <section>
        <div className="flex items-baseline gap-2 mb-6">
          <h2 className="section-title">{cat === 'All' ? 'All Apps' : cat}</h2>
          <span style={{ fontSize: 14, color: 'var(--text-3)' }}>({filtered.length})</span>
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
              {[...Array(8)].map((_,i) => (
                <div key={i} className="animate-pulse"
                  style={{ background: 'var(--bg-card)', borderRadius: 'var(--r)', height: 260 }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-2)' }}
            >
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <p style={{ fontSize: 18, fontWeight: 600, color: 'var(--text)', marginBottom: 8 }}>No apps found</p>
              <p style={{ fontSize: 14 }}>Try a different search or category filter</p>
            </motion.div>
          ) : (
            <motion.div
              key={cat + q}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}
            >
              {filtered.map((a, i) => <AppCard key={a.id} app={a} index={i} />)}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
};

export default Home;
