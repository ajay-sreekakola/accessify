import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './AccountPanel.css';

export default function AccountPanel() {
  const { user, setUser, api } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [tokenVisible, setTokenVisible] = useState(false);
  const token = localStorage.getItem('accessify_token') || '';

  const copyToken = () => {
    navigator.clipboard.writeText(token);
    toast.success('Token copied! Paste into the browser extension.');
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { default: apiMod } = await import('../../context/AuthContext');
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: form.name })
      });
      if (res.ok) {
        setUser(u => ({ ...u, name: form.name }));
        toast.success('Profile updated');
      }
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  return (
    <div className="account-panel animate-fadeIn">
      <div>
        <h1 className="page-title">Account Settings</h1>
        <p className="page-subtitle">Manage your profile and extension access</p>
      </div>

      {/* Profile */}
      <div className="card account-section">
        <div className="section-label">Profile</div>
        <form onSubmit={saveProfile} className="account-form">
          <div className="account-avatar">{user?.name?.[0]?.toUpperCase()}</div>
          <div className="form-fields">
            <div className="form-group">
              <label className="form-label">Display name</label>
              <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="input" value={form.email} disabled style={{ opacity: 0.6 }} />
            </div>
            {user?.disabilityTypes?.length > 0 && (
              <div className="form-group">
                <label className="form-label">Accessibility profile</label>
                <div className="disability-tags">
                  {user.disabilityTypes.map(d => <span key={d} className="badge badge-accent">{d}</span>)}
                </div>
              </div>
            )}
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>

      {/* Extension Token */}
      <div className="card account-section">
        <div class="section-label">Browser Extension Token</div>
        <p className="account-desc">
          Paste this token into the Accessify browser extension to sync your settings to any website.
        </p>
        <div className="token-box">
          <div className="token-value">
            {tokenVisible ? token : '•'.repeat(Math.min(token.length, 60))}
          </div>
          <div className="token-actions">
            <button className="btn btn-secondary" onClick={() => setTokenVisible(v => !v)}>
              {tokenVisible ? '🙈 Hide' : '👁 Show'}
            </button>
            <button className="btn btn-primary" onClick={copyToken}>📋 Copy</button>
          </div>
        </div>
        <div className="token-steps">
          <div className="section-label" style={{ marginTop: 16 }}>How to connect the extension</div>
          {[
            'Open Chrome → chrome://extensions/',
            'Enable Developer Mode → Load unpacked → select /extension folder',
            'Click the Accessify toolbar icon',
            'Paste your token above and click Connect'
          ].map((s, i) => (
            <div key={i} className="token-step">
              <span className="step-num">{i + 1}</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="card account-section">
        <div className="section-label">Usage stats</div>
        <div className="stats-row">
          {[
            { label: 'Member since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—' },
            { label: 'Last login', value: user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : '—' },
            { label: 'Total sessions', value: user?.stats?.totalSessions ?? 0 },
            { label: 'AI assists', value: user?.stats?.aiAssistanceCount ?? 0 },
          ].map(s => (
            <div key={s.label} className="stat-item">
              <div className="stat-val">{s.value}</div>
              <div className="stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
