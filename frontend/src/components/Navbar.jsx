import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { Menu, X } from 'lucide-react';

/* ─── Utility exports (used across pages) ─────────────────────────── */
export const getCategoryIcon = (cat) => ({
  'Productivity': '📋', 'Design': '🎨', 'Developer Tools': '⚙️',
  'Finance': '💰', 'Education': '📚', 'Health & Fitness': '💪',
  'Entertainment': '🎬', 'Security': '🔒', 'Weather': '🌤️',
  'Media': '🎵', 'Games': '🎮',
})[cat] ?? '📱';

const GRADIENTS = ['ig-blue','ig-purple','ig-green','ig-orange','ig-red','ig-teal','ig-indigo','ig-yellow','ig-pink','ig-cyan'];
export const getGradient = (id) => GRADIENTS[((id ?? 1) - 1) % GRADIENTS.length];

/* ─── Navbar ──────────────────────────────────────────────────────── */
const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const loc = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLink = (to, label) => {
    const active = loc.pathname === to;
    return (
      <Link
        key={to} to={to}
        className="relative text-[14px] font-medium transition-all duration-300 px-2 py-1"
        style={{ color: active ? 'var(--text)' : 'var(--text-2)' }}
        onMouseEnter={e => e.target.style.color = 'var(--text)'}
        onMouseLeave={e => e.target.style.color = active ? 'var(--text)' : 'var(--text-2)'}
      >
        {label}
        {active && (
          <motion.div
            layoutId="nav-indicator"
            className="absolute -bottom-[16px] left-0 right-0 h-[2px] bg-blue-500 rounded-t-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"
            initial={false}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
      </Link>
    );
  };

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass py-3' : 'bg-transparent py-5'}`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-8">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-9 h-9 rounded-[10px] ig-blue flex items-center justify-center text-white font-bold text-[16px] shadow-[0_4px_12px_rgba(59,130,246,0.4)] transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              A
            </div>
            <span className="font-bold text-[18px] tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              AppVerse
            </span>
          </Link>

          {/* Centre nav links */}
          <div className="hidden md:flex items-center gap-8">
            {navLink('/', 'Discover')}
            {navLink('/apps', 'Marketplace')}
            {user && navLink('/recommendations', 'AI Picks')}
            {user?.role === 'ROLE_ADMIN'     && navLink('/admin', 'Admin')}
            {user?.role === 'ROLE_DEVELOPER' && navLink('/developer', 'Console')}
          </div>

          {/* Auth cluster */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            {user ? (
              <div className="flex items-center gap-5">
                <div className="flex flex-col items-end">
                  <span className="text-[14px] font-semibold text-white tracking-tight">{user.name}</span>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-blue-400">
                    {user.role === 'ROLE_ADMIN' ? 'Administrator' : user.role === 'ROLE_DEVELOPER' ? 'Developer' : 'Member'}
                  </span>
                </div>
                <div className="w-px h-8 bg-white/10" />
                <button
                  onClick={() => { logout(); navigate('/'); }}
                  className="text-[13px] font-medium text-zinc-400 hover:text-red-400 transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-[14px] font-medium text-zinc-400 hover:text-white transition-colors">
                  Sign in
                </Link>
                <Link to="/register">
                  <motion.button whileTap={{ scale: 0.95 }} className="btn-primary py-2 px-5 text-[13px]">
                    Get started
                  </motion.button>
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile menu toggle */}
          <button className="md:hidden text-zinc-300" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </motion.nav>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-[70px] left-0 right-0 z-40 glass border-t border-white/5 md:hidden overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="text-white font-medium text-lg">Discover</Link>
              <Link to="/apps" onClick={() => setMobileMenuOpen(false)} className="text-white font-medium text-lg">Marketplace</Link>
              {user && <Link to="/recommendations" onClick={() => setMobileMenuOpen(false)} className="text-white font-medium text-lg">AI Picks</Link>}
              {user?.role === 'ROLE_ADMIN' && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-white font-medium text-lg">Admin</Link>}
              {user?.role === 'ROLE_DEVELOPER' && <Link to="/developer" onClick={() => setMobileMenuOpen(false)} className="text-white font-medium text-lg">Console</Link>}
              <div className="w-full h-px bg-white/10 my-2" />
              {user ? (
                <button onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }} className="text-red-400 text-left font-medium text-lg">Sign out</button>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-zinc-300 font-medium text-lg">Sign in</Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-blue-400 font-medium text-lg">Create account</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Spacer to prevent content jump */}
      <div className="h-[74px]" />
    </>
  );
};

export default Navbar;
