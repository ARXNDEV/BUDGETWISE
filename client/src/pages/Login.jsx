import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconBrandGoogle, IconBrandGithub } from '@tabler/icons-react';
import { motion } from 'framer-motion';

export default function Login() {
  const { loginWithEmail, loginWithOAuth } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await loginWithEmail(form.email, form.password);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider) => {
    setOauthLoading(provider);
    setError('');
    try {
      await loginWithOAuth(provider);
    } catch (err) {
      setError(err.message || `Failed to log in with ${provider}`);
      setOauthLoading(null);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="auth-logo">
          <div className="auth-logo-icon">💰</div>
          <span className="auth-logo-text">BudgetWise</span>
        </div>

        <h1>Welcome back</h1>
        <p className="subtitle">Track your finances with absolute clarity</p>

        {error && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="alert alert-error">⚠ {error}</motion.div>}

        <div className="oauth-buttons" style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1, padding: '0.75rem', display: 'flex', justifyContent: 'center' }}
            onClick={() => handleOAuth('google')}
            disabled={oauthLoading !== null}
          >
            {oauthLoading === 'google' ? <span className="loading-spinner" style={{ width: 16, height: 16, borderTopColor: 'var(--text)' }} /> : <IconBrandGoogle size={20} />}
            <span style={{ marginLeft: 6 }}>Google</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1, padding: '0.75rem', display: 'flex', justifyContent: 'center' }}
            onClick={() => handleOAuth('github')}
            disabled={oauthLoading !== null}
          >
            {oauthLoading === 'github' ? <span className="loading-spinner" style={{ width: 16, height: 16, borderTopColor: 'var(--text)' }} /> : <IconBrandGithub size={20} />}
            <span style={{ marginLeft: 6 }}>GitHub</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: 'var(--text3)', fontSize: '0.8rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border2)' }}></div>
          <span style={{ margin: '0 0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Or continue with email</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border2)' }}></div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="you@example.com" autoComplete="email" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="••••••••" autoComplete="current-password" required />
          </div>
          <div style={{ marginTop: '1.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading || oauthLoading !== null}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                  <span className="loading-spinner" style={{ width: 16, height: 16, borderTopColor: 'var(--bg2)' }} />
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </div>
        </form>

        <p className="auth-link">
          No account? <Link to="/register">Create one free</Link>
        </p>
      </motion.div>
    </div>
  );
}
