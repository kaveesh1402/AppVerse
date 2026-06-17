import React, { useContext, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { Menu, X, Play, Search, Bell } from 'lucide-react';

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
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/apps?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate(`/apps`);
    }
  };

  const navLink = (to, label) => {
    const active = loc.pathname === to || 
      (to === '/apps' && (loc.pathname === '/' || loc.pathname.startsWith('/apps/')));
    
    return (
      <Link
        key={to}
        to={to}
        className="relative text-[14px] font-semibold px-3 h-full transition-colors duration-200 flex items-center justify-center shrink-0 select-none"
        style={{ color: active ? 'var(--primary)' : '#9aa0a6' }}
      >
        <span className="relative z-10">{label}</span>
        {active && (
          <motion.div
            layoutId="nav-line-active"
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]"
            initial={false}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
      </Link>
    );
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#0B0F14] border-b border-[#202a37] flex flex-col">
        {/* Main Navbar Row (72px) */}
        <div className="h-[72px] flex items-center w-full">
          <div className="w-full max-w-[1280px] mx-auto px-6 flex items-center justify-between h-full gap-8 min-w-0">
            {/* Left: Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center text-[#0f1214] shrink-0" style={{ background: 'var(--primary)' }}>
                <Play size={16} fill="currentColor" className="ml-0.5" />
              </div>
              <span className="font-bold text-[20px] tracking-tight text-[#FFFFFF] group-hover:text-[var(--primary)] transition-colors hidden sm:block shrink-0">
                AppVerse
              </span>
            </Link>

            {/* Center: Search Bar (occupying 40-50% width) */}
            <div className="w-[45%] max-w-[700px] hidden md:block shrink-0">
              <form onSubmit={handleSearch} className="relative group w-full">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10">
                  <Search size={16} className="text-[#9AA4B2] group-focus-within:text-[var(--primary)] transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search apps..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#121821] hover:bg-[#1c2431] focus:bg-[#121821] text-[#FFFFFF] text-[14px] pl-10 pr-4 py-2 rounded-lg transition-all duration-200 border border-[#202a37] focus:border-[#2e3c4e] outline-none"
                  style={{ height: '40px' }}
                />
              </form>
            </div>

            {/* Right: Notification & Profile */}
            <div className="flex items-center gap-4 shrink-0">
              <button 
                className="md:hidden p-2.5 text-gray-400 hover:bg-[#121821] rounded-full transition-colors"
                onClick={() => navigate('/apps')}
              >
                <Search size={20} />
              </button>
              
              <button className="p-2.5 text-gray-400 hover:bg-[#121821] rounded-full relative transition-colors">
                <Bell size={20} />
                {user && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#0B0F14]"></span>}
              </button>

              {user ? (
                <div className="relative group flex items-center">
                  <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-[#0f1214] flex items-center justify-center font-bold text-sm cursor-pointer shadow-sm hover:ring-2 hover:ring-offset-2 hover:ring-[var(--primary)] hover:ring-offset-[#121821] transition-all">
                    {getInitials(user.name)}
                  </div>
                  {/* Dropdown Menu (Hover) */}
                  <div className="absolute top-full right-0 mt-2 w-56 bg-[#121821] border border-[#202a37] rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right z-50 p-1">
                    <div className="p-3 border-b border-[#202a37]">
                      <p className="font-semibold text-[#FFFFFF] truncate text-sm">{user.name}</p>
                      <p className="text-[12px] text-[#9AA4B2] mt-0.5">{user.role === 'ROLE_ADMIN' ? 'Administrator' : user.role === 'ROLE_DEVELOPER' ? 'Developer' : 'Member'}</p>
                    </div>
                    <div className="p-1">
                      <button
                        onClick={() => { logout(); navigate('/'); }}
                        className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-950/20 rounded-lg transition-colors font-medium cursor-pointer"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link to="/login" className="text-[14px] font-semibold text-gray-300 hover:text-[var(--primary)] transition-colors px-3.5 py-2 rounded-full hover:bg-[#121821]">
                    Sign in
                  </Link>
                  <Link to="/register" className="hidden sm:block">
                    <button className="btn-primary py-2 px-5 text-[14px]">
                      Create account
                    </button>
                  </Link>
                </div>
              )}

              {/* Mobile menu toggle */}
              <button className="lg:hidden text-gray-400 p-2 hover:bg-[#121821] rounded-full transition-colors" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Navigation Row (48px) */}
        <div className="h-12 border-t border-[#202a37]/50 w-full flex items-center">
          <div className="w-full max-w-[1280px] mx-auto px-6 flex items-center gap-8 h-full">
            {navLink('/apps', 'Apps')}
            {user && navLink('/recommendations', 'For You')}
            {user?.role === 'ROLE_ADMIN'     && navLink('/admin', 'Console')}
            {user?.role === 'ROLE_DEVELOPER' && navLink('/developer', 'Console')}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed top-[72px] left-0 right-0 z-40 bg-[#121821] border-b border-[#202a37] shadow-md lg:hidden overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }} className="relative mb-2">
                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search apps..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#121821] pl-10 pr-4 py-2 rounded-full text-sm border-none focus:ring-0 text-[#FFFFFF]"
                />
              </form>
              <Link to="/apps" onClick={() => setMobileMenuOpen(false)} className="text-[#FFFFFF] font-semibold text-base py-1 hover:text-[var(--primary)] transition-colors">Apps</Link>
              {user && <Link to="/recommendations" onClick={() => setMobileMenuOpen(false)} className="text-[#FFFFFF] font-semibold text-base py-1 hover:text-[var(--primary)] transition-colors">For You</Link>}
              {user?.role === 'ROLE_ADMIN' && <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-[#FFFFFF] font-semibold text-base py-1 hover:text-[var(--primary)] transition-colors">Console</Link>}
              {user?.role === 'ROLE_DEVELOPER' && <Link to="/developer" onClick={() => setMobileMenuOpen(false)} className="text-[#FFFFFF] font-semibold text-base py-1 hover:text-[var(--primary)] transition-colors">Console</Link>}
              <div className="w-full h-px bg-[#202a37] my-1" />
              {user ? (
                <button onClick={() => { logout(); navigate('/'); setMobileMenuOpen(false); }} className="text-red-400 text-left font-semibold text-base py-1">Sign out</button>
              ) : (
                <div className="flex flex-col gap-3 pt-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 font-semibold text-base">Sign in</Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-[var(--primary)] font-semibold text-base">Create account</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Spacer to prevent content jump */}
      <div className="h-[120px]" />
    </>
  );
};

export default Navbar;
