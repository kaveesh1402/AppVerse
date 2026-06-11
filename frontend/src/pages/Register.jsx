import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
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
    { id: 'USER',      label: 'User',      desc: 'Browse & download apps',  icon: '👤' },
    { id: 'DEVELOPER', label: 'Developer', desc: 'Publish & manage apps',   icon: '⚙️' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(191,90,242,.08) 0%, transparent 100%)',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        style={{ width: '100%', maxWidth: 400 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 60, height: 60, borderRadius: 16,
            background: 'linear-gradient(145deg,#bf5af2,#ff2d55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 22,
            boxShadow: '0 12px 40px rgba(191,90,242,.3)',
            margin: '0 auto 20px',
          }}>A</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--text)' }}>
            Create your account
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text-2)', marginTop: 6 }}>
            Join the AppVerse community today
          </p>
        </div>

        {/* Error */}
        {error && (
          <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            style={{
              background: 'rgba(255,69,58,.1)', border: '1px solid rgba(255,69,58,.28)',
              borderRadius: 'var(--r-sm)', padding: '10px 14px',
              fontSize: 13, color: 'var(--red)', marginBottom: 20, textAlign: 'center',
            }}>
            {error}
          </motion.p>
        )}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Name */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
              Full name
            </label>
            <input type="text" required placeholder="John Appleseed"
              value={form.name} onChange={set('name')} style={{ padding: '12px 14px' }} />
          </div>

          {/* Email */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
              Email address
            </label>
            <input type="email" required placeholder="you@example.com"
              value={form.email} onChange={set('email')} style={{ padding: '12px 14px' }} />
          </div>

          {/* Password */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8 }}>
              Password <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(min. 6 chars)</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input type={show ? 'text' : 'password'} required placeholder="••••••••"
                value={form.password} onChange={set('password')}
                style={{ padding: '12px 44px 12px 14px' }} />
              <button type="button" onClick={() => setShow(s => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)',
                  display: 'flex', alignItems: 'center' }}>
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* Role */}
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', marginBottom: 10 }}>
              Account type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ROLES.map(r => (
                <motion.button
                  key={r.id} type="button" whileTap={{ scale: 0.97 }}
                  onClick={() => setForm(f => ({ ...f, role: r.id }))}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                    padding: '12px 14px', borderRadius: 'var(--r-sm)', cursor: 'pointer',
                    background: form.role === r.id ? 'rgba(10,132,255,.12)' : 'rgba(255,255,255,.04)',
                    border: form.role === r.id ? '1px solid rgba(10,132,255,.4)' : '1px solid var(--border)',
                    transition: 'all .18s',
                  }}
                >
                  <span style={{ fontSize: 18, marginBottom: 6 }}>{r.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: form.role === r.id ? 'var(--blue-h)' : 'var(--text)' }}>
                    {r.label}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 2, textAlign: 'left' }}>{r.desc}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <motion.button
            type="submit" whileTap={{ scale: 0.97 }} disabled={loading}
            className="btn-primary"
            style={{ width: '100%', marginTop: 4, opacity: loading ? 0.65 : 1, padding: 13 }}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </motion.button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text-2)', marginTop: 28 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--blue-h)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
