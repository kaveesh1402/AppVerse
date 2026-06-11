import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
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
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(10,132,255,.12) 0%, transparent 100%)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        style={{ width: '100%', maxWidth: 380 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 60, height: 60, borderRadius: 16,
            background: 'linear-gradient(145deg,#0a84ff,#30d4ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 22,
            boxShadow: '0 12px 40px rgba(10,132,255,.35)',
            margin: '0 auto 20px',
          }}>A</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--text)' }}>
            Sign in to AppVerse
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 6 }}>
            Enter your credentials below
          </p>
        </div>

        {/* Error */}
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'rgba(255,69,58,.1)', border: '1px solid rgba(255,69,58,.28)',
              borderRadius: 'var(--r-sm)', padding: '10px 14px',
              fontSize: 13, color: 'var(--red)', marginBottom: 20, textAlign: 'center',
            }}
          >
            {error}
          </motion.p>
        )}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Email */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
              Email address
            </label>
            <input
              type="email" required autoComplete="email"
              placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)}
              style={{ padding: '12px 14px' }}
            />
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={show ? 'text' : 'password'} required autoComplete="current-password"
                placeholder="••••••••"
                value={pass} onChange={e => setPass(e.target.value)}
                style={{ padding: '12px 44px 12px 14px' }}
              />
              <button type="button" onClick={() => setShow(s => !s)}
                style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)',
                  display: 'flex', alignItems: 'center',
                }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <motion.button
            type="submit" whileTap={{ scale: 0.97 }} disabled={loading}
            className="btn-primary"
            style={{ width: '100%', marginTop: 4, opacity: loading ? 0.65 : 1, padding: '13px' }}
          >
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                    style={{ animation: 'spin 0.75s linear infinite' }}>
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                  </svg>
                  Signing in…
                </span>
              : 'Sign in'
            }
          </motion.button>
        </form>

        {/* Demo credentials */}
        <div style={{
          marginTop: 24, padding: '14px 16px',
          background: 'rgba(255,255,255,.03)', border: '1px solid var(--border)',
          borderRadius: 'var(--r-sm)',
        }}>
          <p className="label-caps" style={{ marginBottom: 10 }}>Demo accounts</p>
          {[
            { label: 'Admin', email: 'admin@appverse.com', pwd: 'admin123' },
            { label: 'Developer', email: 'dev@appverse.com', pwd: 'dev12345' },
          ].map(d => (
            <div key={d.label} className="flex items-center justify-between" style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{d.label}</span>
              <button
                type="button"
                onClick={() => { setEmail(d.email); setPass(d.pwd); }}
                style={{
                  fontSize: 11, color: 'var(--blue-h)', background: 'none',
                  border: 'none', cursor: 'pointer', fontWeight: 600,
                }}
              >
                Use
              </button>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-2)', marginTop: 28 }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--blue-h)', fontWeight: 600 }}>Create one</Link>
        </p>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Login;
