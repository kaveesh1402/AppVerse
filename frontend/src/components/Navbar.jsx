import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';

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

  const navLink = (to, label) => {
    const active = loc.pathname === to;
    return (
      <Link
        key={to} to={to}
        className="text-[13px] font-medium transition-colors px-1"
        style={{ color: active ? 'var(--text)' : 'var(--text-2)' }}
        onMouseEnter={e => e.target.style.color = 'var(--text)'}
        onMouseLeave={e => e.target.style.color = active ? 'var(--text)' : 'var(--text-2)'}
      >
        {label}
      </Link>
    );
  };

  return (
    <motion.nav
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass sticky top-0 z-50"
    >
      <div className="max-w-6xl mx-auto px-6 h-[54px] flex items-center justify-between gap-6">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-7 h-7 rounded-[8px] ig-blue flex items-center justify-center text-white font-bold text-[13px] shadow-md">A</div>
          <span className="font-semibold text-[15px] tracking-tight" style={{ color: 'var(--text)' }}>AppVerse</span>
        </Link>

        {/* Centre nav links */}
        <div className="hidden md:flex items-center gap-7">
          {navLink('/', 'Discover')}
          {navLink('/apps', 'Marketplace')}
          {user && navLink('/recommendations', 'AI Picks')}
          {user?.role === 'ROLE_ADMIN'     && navLink('/admin', 'Admin')}
          {user?.role === 'ROLE_DEVELOPER' && navLink('/developer', 'Console')}
        </div>

        {/* Auth cluster */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <div className="hidden md:flex flex-col items-end">
                <span className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>{user.name}</span>
                <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>
                  {user.role === 'ROLE_ADMIN' ? 'Administrator' : user.role === 'ROLE_DEVELOPER' ? 'Developer' : 'Member'}
                </span>
              </div>
              <div className="w-px h-5 opacity-20 bg-white hidden md:block" />
              <button
                onClick={() => { logout(); navigate('/'); }}
                className="text-[13px] font-medium transition-colors"
                style={{ color: 'var(--text-2)' }}
                onMouseEnter={e => e.target.style.color = 'var(--red)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-2)'}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-[13px] font-medium transition-colors"
                style={{ color: 'var(--text-2)' }}
                onMouseEnter={e => e.target.style.color = 'var(--text)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-2)'}>
                Sign in
              </Link>
              <Link to="/register">
                <motion.span whileTap={{ scale: 0.95 }} className="btn-get cursor-pointer">Get started</motion.span>
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
