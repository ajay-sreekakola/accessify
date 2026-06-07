import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './AuthPages.css';

const DISABILITY_OPTIONS = [
  { value: 'dyslexia', label: '📖 Dyslexia' },
  { value: 'adhd', label: '🎯 ADHD' },
  { value: 'autism', label: '🌊 Autism' },
  { value: 'low-vision', label: '👁️ Low Vision' },
  { value: 'color-blind', label: '🎨 Color Blind' },
  { value: 'motor', label: '♿ Motor' },
  { value: 'cognitive', label: '🧠 Cognitive' },
  { value: 'other', label: '✦ Other' },
];

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const toggle = (val) => setSelected(s => s.includes(val) ? s.filter(v => v !== val) : [...s, val]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('All fields required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, selected);
      toast.success('Account created! Setting up your profile...');
      navigate('/onboarding');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-decoration" />
      <div className="auth-container animate-fadeIn" style={{ maxWidth: 480 }}>
        <div className="auth-logo">
          <div className="logo-icon">A</div>
          <span>Accessify</span>
        </div>

        <div className="auth-card">
          <h1 className="auth-title">Create your profile</h1>
          <p className="auth-subtitle">Personalized accessibility starts here</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input className="input" placeholder="Alex Johnson" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="input" placeholder="At least 6 characters" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
            </div>

            <div className="form-group">
              <label className="form-label">Your needs <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional – helps AI personalize)</span></label>
              <div className="disability-grid">
                {DISABILITY_OPTIONS.map(opt => (
                  <label key={opt.value} className={`disability-option ${selected.includes(opt.value) ? 'selected' : ''}`}>
                    <input type="checkbox" onChange={() => toggle(opt.value)} />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
              {loading ? <><span className="btn-spinner" />Creating account...</> : 'Create account →'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
