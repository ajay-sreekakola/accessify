import React, { useState } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SettingsPanel from '../components/Panel/SettingsPanel';
import PresetsPanel from '../components/Panel/PresetsPanel';
import AIAssistant from '../components/Panel/AIAssistant';
import PreviewPanel from '../components/Preview/PreviewPanel';
import StatsPanel from '../components/Dashboard/StatsPanel';
import AccountPanel from '../components/Dashboard/AccountPanel';
import './DashboardPage.css';

const NAV = [
  { to: '.', label: 'Overview', icon: '◈', end: true },
  { to: 'settings', label: 'Settings', icon: '⚙' },
  { to: 'presets', label: 'Presets', icon: '✦' },
  { to: 'ai', label: 'AI Assistant', icon: '✺' },
  { to: 'preview', label: 'Preview', icon: '⬡' },
  { to: 'account', label: 'Account', icon: '◉' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">A</div>
            <span>Accessify</span>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-email">{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-ghost sidebar-logout" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <button className="hamburger" onClick={() => setSidebarOpen(true)}>☰</button>
          <div className="header-right">
            <div className="badge badge-teal">Beta</div>
            <div className="user-badge" onClick={() => setSidebarOpen(true)}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <Routes>
            <Route index element={<StatsPanel />} />
            <Route path="settings" element={<SettingsPanel />} />
            <Route path="presets" element={<PresetsPanel />} />
            <Route path="ai" element={<AIAssistant />} />
            <Route path="preview" element={<PreviewPanel />} />
            <Route path="account" element={<AccountPanel />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
