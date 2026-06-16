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
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#05050A]">
      {/* Ambient background glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
      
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
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white mx-auto mb-6 shadow-[0_0_30px_rgba(59,130,246,0.4)]"
          >
            <LayoutTemplate size={32} />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
            Welcome to AppVerse
          </h1>
          <p className="text-zinc-400 font-medium">
            Sign in to your account
          </p>
        </div>

        <div className="glass-card p-8 md:p-10 shadow-[0_30px_60px_rgba(0,0,0,0.4)]">
          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-[14px] font-medium text-red-400 mb-6 text-center"
            >
              {error}
            </motion.p>
          )}

          <form onSubmit={submit} className="flex flex-col gap-5">
            {/* Email */}
            <div>
              <label className="block text-[13px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Email Address
              </label>
              <input
                type="email" required autoComplete="email"
                placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 text-[15px] text-white focus:outline-none focus:border-blue-500/50 transition-colors"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[13px] font-bold uppercase tracking-wider text-zinc-400">
                  Password
                </label>
                <a href="#" className="text-[12px] font-bold text-blue-400 hover:text-blue-300 transition-colors">Forgot?</a>
              </div>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} required autoComplete="current-password"
                  placeholder="••••••••"
                  value={pass} onChange={e => setPass(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-3.5 pr-12 text-[15px] text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <motion.button
              type="submit" whileTap={{ scale: 0.98 }} disabled={loading}
              className="btn-primary w-full py-4 text-[16px] mt-2 shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)]"
              style={{ opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Signing in…
                  </span>
                : 'Sign in to Account'
              }
            </motion.button>
          </form>

          {/* Demo credentials */}
          <div className="mt-8 p-5 bg-white/[0.02] border border-white/5 rounded-xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-4 text-center">Demo Accounts</p>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Admin', email: 'admin@appverse.com', pwd: 'admin123' },
                { label: 'Developer', email: 'dev@appverse.com', pwd: 'dev12345' },
              ].map(d => (
                <div key={d.label} className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 transition-colors group">
                  <span className="text-[13px] font-medium text-zinc-400 group-hover:text-white transition-colors">{d.label}</span>
                  <button
                    type="button"
                    onClick={() => { setEmail(d.email); setPass(d.pwd); }}
                    className="text-[12px] font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500 hover:text-white px-3 py-1 rounded-md transition-colors"
                  >
                    Auto-fill
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-[14px] text-zinc-500 mt-8 font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-white hover:text-blue-400 font-bold transition-colors">Create one now</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
