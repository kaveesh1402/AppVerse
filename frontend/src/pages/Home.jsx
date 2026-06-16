import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, Zap, Star, ChevronRight, Download } from 'lucide-react';
import api from '../services/api';
import AppCard from '../components/AppCard';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const CATS = ['All','Productivity','Design','Developer Tools','Finance','Education','Health & Fitness','Entertainment','Security','Weather','Media'];

/* ─── Featured Hero Card ──────────────────────────────────────────── */
const HeroCard = ({ app }) => {
  if (!app) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden mb-16 group cursor-pointer"
      style={{
        borderRadius: 'var(--r-xl)',
        background: 'linear-gradient(135deg, rgba(20,20,35,0.8) 0%, rgba(10,10,20,0.9) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-700"
        style={{ background: 'radial-gradient(circle at 20% 50%, rgba(59,130,246,0.15) 0%, transparent 60%)' }} />
      <div className="absolute inset-0 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-700 delay-100"
        style={{ background: 'radial-gradient(circle at 80% 20%, rgba(139,92,246,0.15) 0%, transparent 60%)' }} />

      <div className="relative flex flex-col md:flex-row items-center md:items-stretch gap-8 md:gap-12 p-8 md:p-12">
        {/* App icon */}
        <motion.div
          whileHover={{ scale: 1.05, rotate: -2 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          className={`${getGradient(app.id)} shrink-0 flex items-center justify-center relative`}
          style={{ width: 120, height: 120, borderRadius: 28, fontSize: 56, boxShadow: '0 15px 35px rgba(0,0,0,0.3)' }}
        >
          {getCategoryIcon(app.category)}
          <div className="absolute inset-0 rounded-[28px] border border-white/20 pointer-events-none" />
        </motion.div>

        {/* Text block */}
        <div className="flex-1 flex flex-col justify-center text-center md:text-left min-w-0">
          <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
            <span className="badge-green bg-emerald-500/10 text-emerald-400 border-emerald-500/20 flex items-center gap-1.5 px-3 py-1">
              <Zap size={12} className="fill-current" /> App of the week
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{app.category}</span>
          </div>
          
          <h2 className="font-bold text-white mb-3 tracking-tight"
            style={{ fontSize: 'clamp(28px, 5vw, 42px)', lineHeight: 1.1 }}>
            {app.name}
          </h2>
          
          <p className="mb-8 leading-relaxed text-zinc-400 text-[15px] md:text-[16px] max-w-2xl line-clamp-2 md:line-clamp-3">
            {app.description}
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-5 mt-auto">
            <button className="btn-primary w-full sm:w-auto px-8 py-3 text-[15px]">
              <Download size={18} /> Get · Free
            </button>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 bg-white/5 rounded-full px-3 py-1.5 border border-white/5">
                <Star size={14} className="fill-yellow-500 text-yellow-500" />
                <span className="font-semibold text-white">4.9</span>
              </div>
              <span className="text-zinc-500 font-medium">
                {((app.downloadCount || 0) / 1000).toFixed(1)}K+ downloads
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
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.5, ease: "easeOut" }}
    className="glass-card flex items-center gap-4 cursor-pointer p-4 group"
  >
    <span className="font-bold text-xl text-zinc-600 w-6 text-center tabular-nums group-hover:text-blue-400 transition-colors">
      {rank}
    </span>
    <div
      className={`${getGradient(app.id)} shrink-0 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110`}
      style={{ width: 48, height: 48, borderRadius: 14, fontSize: 24 }}
    >
      {getCategoryIcon(app.category)}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-[15px] text-white truncate group-hover:text-blue-400 transition-colors">{app.name}</p>
      <p className="text-[13px] text-zinc-500">{app.category}</p>
    </div>
    <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-2 group-hover:translate-x-0">
      <ChevronRight size={16} className="text-white" />
    </div>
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
    <div className="max-w-7xl mx-auto px-6 pb-24">

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="pt-24 pb-20 text-center relative"
      >
        {/* Background glow for hero section */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-500/20 blur-[120px] rounded-full pointer-events-none" />

        {/* AI badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="inline-flex items-center gap-2 mb-8 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5"
        >
          <Zap size={14} className="text-blue-400 fill-blue-400" />
          <span className="text-sm font-semibold text-blue-400 tracking-wide">Powered by Gemini AI</span>
        </motion.div>

        {/* Headline */}
        <h1 className="hero-title mb-6 mx-auto max-w-4xl">
          <span className="grad-text">The premium </span>
          <span className="grad-text-primary">app ecosystem</span>
        </h1>

        {/* Subtext */}
        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
          Discover, download, and deploy the world's most powerful applications, beautifully curated for professionals.
        </p>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="relative max-w-2xl mx-auto group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
          <div className="relative bg-[#0a0a14] border border-white/10 rounded-2xl p-2 flex items-center shadow-2xl">
            <Search size={20} className="text-zinc-400 ml-4 mr-2" />
            <input
              type="text"
              placeholder="Search apps, categories, or developers..."
              value={q}
              onChange={e => setQ(e.target.value)}
              className="w-full bg-transparent border-none outline-none text-white text-lg px-2 py-3 placeholder:text-zinc-600 focus:ring-0"
              style={{ boxShadow: 'none' }}
            />
            <div className="hidden sm:flex items-center gap-2 mr-2">
              <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/5 border border-white/10 text-xs font-semibold text-zinc-400">
                ⌘ K
              </kbd>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* ── Featured banner ───────────────────────────────────────── */}
      <HeroCard app={featured} />

      {/* ── Trending ──────────────────────────────────────────────── */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
              <TrendingUp size={20} className="text-orange-500" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Trending Now</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trending.map((a,i) => <TrendRow key={a.id} app={a} rank={i+1} delay={i*0.1} />)}
        </div>
      </section>

      <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-16" />

      {/* ── Category filters ──────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-bold tracking-tight text-white">
            {cat === 'All' ? 'Discover Apps' : cat}
          </h2>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-zinc-400">
            {filtered.length}
          </span>
        </div>
        
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 md:mx-0 md:px-0">
          {CATS.map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-[14px] font-medium transition-all duration-300 border ${
                cat === c 
                  ? 'bg-blue-500 text-white border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                  : 'bg-white/5 text-zinc-400 border-white/5 hover:bg-white/10 hover:text-white'
              }`}
            >
              {c === 'All' ? '✦ All Categories' : c}
            </button>
          ))}
        </div>
      </div>

      {/* ── App grid ──────────────────────────────────────────────── */}
      <section>
        <AnimatePresence mode="wait">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_,i) => (
                <div key={i} className="animate-pulse bg-white/5 rounded-[24px] border border-white/5 h-[320px]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-32 rounded-3xl border border-white/5 border-dashed bg-white/[0.02]"
            >
              <div className="w-20 h-20 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-6">
                <Search size={32} className="text-zinc-500" />
              </div>
              <p className="text-2xl font-bold text-white mb-2">No apps found</p>
              <p className="text-zinc-400">Try adjusting your search query or category filter</p>
            </motion.div>
          ) : (
            <motion.div
              key={cat + q}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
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
