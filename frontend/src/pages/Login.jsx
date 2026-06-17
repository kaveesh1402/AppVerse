import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LayoutTemplate } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail]     = useState('');
  const [pass, setPass]       = useState('');
  const [show, setShow]       = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const u = await login(email, pass);
      if (u.role === 'ROLE_ADMIN') navigate('/admin');
      else if (u.role === 'ROLE_DEVELOPER') navigate('/developer');
      else navigate('/');
    } catch {
      setError('Incorrect email or password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#0F1214]">
      {/* Ambient background blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[var(--primary)]/5 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="w-16 h-16 rounded-2xl bg-[var(--primary)] flex items-center justify-center text-[#0F1214] mx-auto mb-6 shadow-md"
          >
            <LayoutTemplate size={32} />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f1f3f4] mb-2">
            Welcome to AppVerse
          </h1>
          <p className="text-[#9aa0a6] font-medium">
            Sign in to your account
          </p>
        </div>

        <div className="bg-[#171b1e] rounded-[24px] p-8 md:p-10 border border-[#2a3036] shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-red-950/25 border border-red-900/50 rounded-xl p-3 text-[14px] font-medium text-red-400 mb-6 text-center"
            >
              {error}
            </motion.p>
          )}

          <form onSubmit={submit} className="flex flex-col gap-5">
            {/* Email */}
            <div>
              <label className="block text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-2">
                Email Address
              </label>
              <input
                type="email" required autoComplete="email"
                placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#202427] hover:bg-[#2a3036] focus:bg-[#1f2429] border border-[#2a3036] focus:border-[var(--primary)] rounded-xl p-3.5 text-[15px] text-[#f1f3f4] focus:outline-none focus:ring-2 focus:ring-[var(--primary-glow)] transition-all placeholder:text-[#9aa0a6]/40"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6]">
                  Password
                </label>
                <a href="#" className="text-[12px] font-bold text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors">Forgot?</a>
              </div>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} required autoComplete="current-password"
                  placeholder="••••••••"
                  value={pass} onChange={e => setPass(e.target.value)}
                  className="w-full bg-[#202427] hover:bg-[#2a3036] focus:bg-[#1f2429] border border-[#2a3036] focus:border-[var(--primary)] rounded-xl p-3.5 pr-12 text-[15px] text-[#f1f3f4] focus:outline-none focus:ring-2 focus:ring-[var(--primary-glow)] transition-all placeholder:text-[#9aa0a6]/40"
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa0a6]/65 hover:text-[#f1f3f4] transition-colors">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              type="submit" whileTap={{ scale: 0.98 }} disabled={loading}
              className="btn-primary w-full py-4 rounded-xl text-[16px] mt-4 shadow-sm"
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 rounded-full border-2 border-slate-900/30 border-t-slate-950 animate-spin" />
                    Signing in…
                  </span>
                : 'Sign in to Account'
              }
            </motion.button>
          </form>

          {/* Demo credentials */}
          <div className="mt-8 p-5 bg-[#202427]/40 border border-[#2a3036] rounded-xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-4 text-center">Demo Accounts</p>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Admin', email: 'admin@appverse.com', pwd: 'admin123' },
                { label: 'Developer', email: 'dev@appverse.com', pwd: 'dev12345' },
              ].map(d => (
                <div key={d.label} className="flex items-center justify-between p-2 rounded-lg hover:bg-[#202427]/70 transition-colors group">
                  <span className="text-[13px] font-medium text-[#9aa0a6] group-hover:text-[#f1f3f4] transition-colors">{d.label}</span>
                  <button
                    type="button"
                    onClick={() => { setEmail(d.email); setPass(d.pwd); }}
                    className="text-[12px] font-bold text-[var(--primary)] bg-[#1c3524] hover:bg-[var(--primary-hover)] hover:text-[#0F1214] border border-[#244a31] px-3 py-1 rounded-md transition-colors"
                  >
                    Auto-fill
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-[14px] text-[#9aa0a6] mt-8 font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-bold transition-colors">Create one now</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
