import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, api } from '../../context/AuthContext';
import './StatsPanel.css';

export default function StatsPanel() {
  const { user, settings } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/profile/stats').then(r => setStats(r.data.stats)).catch(() => {});
  }, []);

  const activeSettings = Object.entries(settings || {}).filter(([k, v]) => {
    const defaults = { fontSize: 16, lineHeight: 1.5, letterSpacing: 0, wordSpacing: 0, saturation: 100, ttsSpeed: 1 };
    return v !== false && v !== 'none' && v !== 'normal' && v !== 'default' && v !== 'auto' && v !== 'left' && v !== defaults[k];
  });

  const quickLinks = [
    { to: '/dashboard/settings', icon: '⚙', label: 'Adjust Settings', color: 'var(--accent)' },
    { to: '/dashboard/presets', icon: '✦', label: 'Apply Preset', color: 'var(--teal)' },
    { to: '/dashboard/ai', icon: '✺', label: 'Ask AI', color: 'var(--amber)' },
    { to: '/dashboard/preview', icon: '⬡', label: 'Preview Changes', color: 'var(--green)' },
  ];

  return (
    <div className="stats-panel animate-fadeIn">
      <div className="stats-header">
        <div>
          <h1 className="page-title">Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Your accessibility dashboard</p>
        </div>
        {user?.disabilityTypes?.length > 0 && (
          <div className="profile-badges">
            {user.disabilityTypes.map(d => <span key={d} className="badge badge-accent">{d}</span>)}
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="stats-grid">
        {[
          { label: 'Sessions', value: stats?.totalSessions ?? '—', icon: '◈', color: 'var(--accent)' },
          { label: 'Settings Changed', value: stats?.settingsChanges ?? '—', icon: '⚙', color: 'var(--teal)' },
          { label: 'AI Assists', value: stats?.aiAssistanceCount ?? '—', icon: '✺', color: 'var(--amber)' },
          { label: 'Sites Visited', value: stats?.sitesVisited ?? '—', icon: '⬡', color: 'var(--green)' },
        ].map(s => (
          <div key={s.label} className="stat-card card">
            <div className="stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="section-label">Quick actions</div>
      <div className="quick-links">
        {quickLinks.map(l => (
          <Link key={l.to} to={l.to} className="quick-link card">
            <div className="quick-icon" style={{ color: l.color }}>{l.icon}</div>
            <span>{l.label}</span>
            <span className="quick-arrow">→</span>
          </Link>
        ))}
      </div>

      {/* Active settings */}
      {activeSettings.length > 0 && (
        <div className="active-settings card">
          <div className="section-label">Active customizations</div>
          <div className="active-grid">
            {activeSettings.map(([key, value]) => (
              <div key={key} className="active-setting-chip">
                <span className="active-key">{key}</span>
                <span className="active-val">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extension callout */}
      <div className="extension-card card">
        <div className="extension-content">
          <div className="extension-icon">🧩</div>
          <div>
            <div className="extension-title">Browser Extension</div>
            <div className="extension-desc">Install the Accessify extension to apply your settings on any website in real-time. Works on Chrome, Firefox, and Edge.</div>
          </div>
        </div>
        <div className="extension-actions">
          <div className="badge badge-teal">Coming Soon</div>
          <div className="extension-note">The /extension folder contains the full extension code ready to load unpacked.</div>
        </div>
      </div>
    </div>
  );
}
