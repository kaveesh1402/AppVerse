import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import appService from '../services/appService';
import AppCard from '../components/AppCard';
import { getGradient, getCategoryIcon } from '../components/Navbar';

const CATS = ['All', 'Productivity', 'Design', 'Developer Tools', 'Finance', 'Education', 'Health & Fitness', 'Entertainment', 'Security', 'Weather', 'Media'];
const RATINGS = [4.9, 4.7, 4.5, 4.8, 4.6, 4.7, 4.9, 4.5, 4.3, 4.8];

/* ─────────────────────────────────────────────────────────────────────
   FeaturedCard
   Premium card: 320×196px. No fake mockups. No empty frames.
   Icon + meta top-left. Description centre. Rating + Install bottom.
   ──────────────────────────────────────────────────────────────────── */
const FeaturedCard = ({ app }) => {
  const navigate = useNavigate();
  const gradient = getGradient(app.id);
  const icon     = getCategoryIcon(app.category);
  const rating   = RATINGS[(app.id - 1) % RATINGS.length] ?? 4.5;

  return (
    <div
      onClick={() => navigate(`/apps/${app.id}`)}
      className="shrink-0 cursor-pointer select-none bg-[#121821] border border-[#202a37] rounded-xl hover:border-[#2e3c4e] transition-colors duration-150 overflow-hidden box-border"
      style={{ width: 320, height: 196 }}
    >
      {/* Inner padding via flex column */}
      <div className="flex flex-col h-full p-4 gap-0">

        {/* Row 1 — Icon + Name/Category (48px icon, tight text) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className={`w-12 h-12 rounded-xl ${gradient} flex items-center justify-center text-[22px] shrink-0`}>
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15px] font-semibold text-[#FFFFFF] truncate leading-tight">
              {app.name}
            </h3>
            <p className="text-[12px] text-[#9AA4B2] truncate mt-0.5">
              {app.category} · {app.developerName || 'AppVerse Dev'}
            </p>
          </div>
        </div>

        {/* Row 2 — Description (fills remaining space, 3-line clamp) */}
        <p className="text-[13px] text-[#9AA4B2] leading-[1.55] mt-3 mb-0 overflow-hidden flex-1 line-clamp-3">
          {app.description}
        </p>

        {/* Row 3 — Rating + Install (pinned to bottom, 32px height) */}
        <div className="flex items-center justify-between shrink-0 pt-3 mt-auto border-t border-[#202a37]/60">
          <div className="flex items-center gap-1.5">
            <Star size={12} className="fill-yellow-400 text-yellow-400 shrink-0" />
            <span className="text-[13px] font-semibold text-[#FFFFFF]">{rating}</span>
            <span className="text-[12px] text-[#9AA4B2] ml-1">Free</span>
          </div>
          <button
            className="w-[80px] h-8 bg-[var(--primary)] hover:bg-[var(--primary-h)] text-[#0f1214] rounded-full text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center shrink-0"
            onClick={(e) => { e.stopPropagation(); navigate(`/apps/${app.id}`); }}
          >
            Install
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────
   FeaturedSection
   Title: 28px bold (larger than normal section titles for hierarchy).
   Horizontal scroll carousel, no fake containers around it.
   ──────────────────────────────────────────────────────────────────── */
const FeaturedSection = ({ apps }) => {
  if (!apps || apps.length === 0) return null;
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: 16 }}>
        Featured Apps
      </h2>
      <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x">
        {apps.map(a => (
          <div key={a.id} className="snap-start shrink-0">
            <FeaturedCard app={a} />
          </div>
        ))}
      </div>
    </section>
  );
};

/* ─────────────────────────────────────────────────────────────────────
   AppSection
   Title: 20px semibold (clearly subordinate to Featured 28px).
   8-col grid of contained vertical AppCards.
   ──────────────────────────────────────────────────────────────────── */
const AppSection = ({ title, apps }) => {
  const navigate = useNavigate();
  if (!apps || apps.length === 0) return null;
  return (
    <section style={{ marginBottom: 48 }}>
      <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
          {title}
        </h2>
        <button
          onClick={() => navigate('/apps')}
          className="text-[13px] text-[var(--primary)] font-semibold hover:text-[var(--primary-h)] transition-colors cursor-pointer"
        >
          View all →
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-3">
        {apps.slice(0, 6).map(a => (
          <AppCard key={a.id} app={a} />
        ))}
      </div>
    </section>
  );
};

/* ─────────────────────────────────────────────────────────────────────
   Home Page
   ──────────────────────────────────────────────────────────────────── */
const Home = () => {
  const [apps, setApps]         = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [cat, setCat]           = useState('All');
  const [loading, setLoading]   = useState(true);
  const [searchParams]          = useSearchParams();
  const q                       = searchParams.get('q') || '';

  useEffect(() => {
    appService.getAllApps()
      .then(r => { setApps(r.data); setFiltered(r.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let r = apps;
    if (cat !== 'All') r = r.filter(a => a.category === cat);
    if (q.trim()) {
      r = r.filter(a =>
        a.name?.toLowerCase().includes(q.toLowerCase()) ||
        a.description?.toLowerCase().includes(q.toLowerCase())
      );
    }
    setFiltered(r);
  }, [cat, q, apps]);

  const trending    = [...apps].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)).slice(0, 8);
  const newReleases = [...apps].reverse().slice(0, 8);
  const recommended = [...apps].sort(() => 0.5 - Math.random()).slice(0, 8);
  const topRated    = [...apps].slice(0, 8);
  const featured    = apps.slice(0, 6);

  return (
    <div className="global-container animate-fade-in min-w-0" style={{ paddingTop: 24, paddingBottom: 96 }}>

      {/* ── Category Chips ──────────────────────────────────────────── */}
      {!q && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto min-w-0" style={{ height: 32, marginBottom: 24 }}>
          {CATS.map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`whitespace-nowrap px-4 rounded-full text-[13px] font-medium border cursor-pointer select-none shrink-0 transition-colors duration-150 flex items-center h-8 ${
                cat === c
                  ? 'bg-[var(--primary)] text-[#0f1214] border-[var(--primary)]'
                  : 'bg-transparent text-[#9AA4B2] border-[#202a37] hover:border-[#2e3c4e] hover:text-[#FFFFFF]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* ── Loading skeletons ────────────────────────────────────────── */}
      {loading ? (
        <div>
          <div style={{ marginBottom: 48 }}>
            <div className="skeleton h-6 w-44 rounded mb-4 animate-pulse" />
            <div className="flex gap-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton shrink-0 rounded-xl animate-pulse" style={{ width: 320, height: 196 }} />
              ))}
            </div>
          </div>
          {[0, 1].map(s => (
            <div key={s} style={{ marginBottom: 48 }}>
              <div className="skeleton h-5 w-36 rounded animate-pulse" style={{ marginBottom: 16 }} />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="skeleton rounded-xl animate-pulse" style={{ height: 152 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {/* ── Search / Category results ─────────────────────────── */}
          {q || cat !== 'All' ? (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
            >
              <h2 style={{ fontSize: 20, fontWeight: 600, color: '#FFFFFF', marginBottom: 24 }}>
                {q ? `Results for "${q}"` : `${cat} Apps`}
              </h2>
              {filtered.length === 0 ? (
                <div className="text-center" style={{ paddingTop: 80, paddingBottom: 80 }}>
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#121821] border border-[#202a37] flex items-center justify-center mb-4">
                    <Search size={20} className="text-[#9AA4B2]" />
                  </div>
                  <p className="text-[15px] font-semibold text-[#FFFFFF] mb-1">No results found</p>
                  <p className="text-[#9AA4B2] text-[13px]">Try a different search term or category</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-3">
                  {filtered.map(a => <AppCard key={a.id} app={a} />)}
                </div>
              )}
            </motion.div>
          ) : (
            /* ── Default home view ──────────────────────────────── */
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.18 }}
            >
              <FeaturedSection apps={featured} />
              <AppSection title="Trending Apps"  apps={trending} />
              <AppSection title="AI Recommended" apps={recommended} />
              <AppSection title="New Releases"   apps={newReleases} />
              <AppSection title="Top Rated"      apps={topRated} />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default Home;
