import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LayoutTemplate, User, Settings, AlertTriangle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', password: '', role: 'USER' });
  const [show, setShow]       = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Registration failed. Try again.');
    } finally { setLoading(false); }
  };

  const ROLES = [
    { id: 'USER',      label: 'User',      desc: 'Browse & download apps',  icon: User },
    { id: 'DEVELOPER', label: 'Developer', desc: 'Publish & manage apps',   icon: Settings },
  ];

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
        <div className="text-center mb-8">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: -5 }}
            className="w-16 h-16 rounded-2xl bg-[var(--primary)] flex items-center justify-center text-[#0F1214] mx-auto mb-6 shadow-md"
          >
            <LayoutTemplate size={32} />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-[#f1f3f4] mb-2">
            Create an Account
          </h1>
          <p className="text-[#9aa0a6] font-medium">
            Join the AppVerse community today
          </p>
        </div>

        <div className="bg-[#171b1e] rounded-[24px] p-8 md:p-10 border border-[#2a3036] shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-red-950/25 border border-red-900/50 rounded-xl p-3 mb-6 flex items-center gap-2 justify-center text-red-400"
            >
              <AlertTriangle size={16} />
              <span className="text-[14px] font-medium">{error}</span>
            </motion.div>
          )}

          <form onSubmit={submit} className="flex flex-col gap-5">
            {/* Name */}
            <div>
              <label className="block text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-2">
                Full Name
              </label>
              <input type="text" required placeholder="John Appleseed"
                value={form.name} onChange={set('name')} 
                className="w-full bg-[#202427] hover:bg-[#2a3036] focus:bg-[#1f2429] border border-[#2a3036] focus:border-[var(--primary)] rounded-xl p-3.5 text-[15px] text-[#f1f3f4] focus:outline-none focus:ring-2 focus:ring-[var(--primary-glow)] transition-all placeholder:text-[#9aa0a6]/40" 
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-2">
                Email Address
              </label>
              <input type="email" required placeholder="you@example.com"
                value={form.email} onChange={set('email')} 
                className="w-full bg-[#202427] hover:bg-[#2a3036] focus:bg-[#1f2429] border border-[#2a3036] focus:border-[var(--primary)] rounded-xl p-3.5 text-[15px] text-[#f1f3f4] focus:outline-none focus:ring-2 focus:ring-[var(--primary-glow)] transition-all placeholder:text-[#9aa0a6]/40" 
              />
            </div>

            {/* Password */}
            <div>
              <label className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-2">
                Password <span className="text-[11px] font-medium normal-case tracking-normal text-[#9aa0a6]/50">(min. 6 chars)</span>
              </label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} required placeholder="••••••••"
                  value={form.password} onChange={set('password')}
                  className="w-full bg-[#202427] hover:bg-[#2a3036] focus:bg-[#1f2429] border border-[#2a3036] focus:border-[var(--primary)] rounded-xl p-3.5 pr-12 text-[15px] text-[#f1f3f4] focus:outline-none focus:ring-2 focus:ring-[var(--primary-glow)] transition-all placeholder:text-[#9aa0a6]/40" 
                />
                <button type="button" onClick={() => setShow(s => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9aa0a6]/65 hover:text-[#f1f3f4] transition-colors">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Role */}
            <div className="mt-2">
              <label className="block text-[13px] font-bold uppercase tracking-wider text-[#9aa0a6] mb-3">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                {ROLES.map(r => (
                  <motion.button
                    key={r.id} type="button" whileTap={{ scale: 0.97 }}
                    onClick={() => setForm(f => ({ ...f, role: r.id }))}
                    className={`flex flex-col items-center p-4 rounded-xl transition-all duration-300 border ${
                      form.role === r.id 
                        ? 'bg-[#1c3524] border-[var(--primary)] text-[#81c995] shadow-[0_4px_12px_rgba(52,168,83,0.2)]' 
                        : 'bg-[#202427] border-[#2a3036] hover:bg-[#2a3036] hover:border-[#3e4750] text-[#9aa0a6]'
                    }`}
                  >
                    <r.icon size={24} className={`mb-3 ${form.role === r.id ? 'text-[#81c995]' : 'text-gray-500'}`} />
                    <span className={`text-[14px] font-bold mb-1 ${form.role === r.id ? 'text-[#81c995]' : 'text-[#9aa0a6]'}`}>
                      {r.label}
                    </span>
                    <span className={`text-[11px] text-center leading-tight ${form.role === r.id ? 'text-[#81c995]/80' : 'text-[#9aa0a6]/60'}`}>
                      {r.desc}
                    </span>
                  </motion.button>
                ))}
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
                    Creating account…
                  </span>
                : 'Create Account'
              }
            </motion.button>
          </form>
        </div>
        
        <p className="text-center text-[14px] text-[#9aa0a6] mt-8 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-bold transition-colors">Sign in here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
