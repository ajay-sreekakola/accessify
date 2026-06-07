import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './PresetsPanel.css';

export default function PresetsPanel() {
  const { applyPreset, settings } = useAuth();
  const [presets, setPresets] = useState({ builtIn: [], custom: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    api.get('/presets').then(r => setPresets(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleApply = async (s) => {
    await applyPreset(s);
    toast.success('Preset applied!');
  };

  const handleSaveCurrent = async () => {
    if (!newName.trim()) return toast.error('Please enter a name');
    setSaving(true);
    try {
      const res = await api.post('/presets', { name: newName, description: newDesc, settings });
      setPresets(p => ({ ...p, custom: res.data.presets }));
      setShowSave(false);
      setNewName(''); setNewDesc('');
      toast.success('Preset saved!');
    } catch { toast.error('Failed to save preset'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this preset?')) return;
    await api.delete(`/presets/${id}`);
    setPresets(p => ({ ...p, custom: p.custom.filter(c => c._id !== id) }));
    toast.success('Preset deleted');
  };

  if (loading) return <div className="presets-panel animate-fadeIn"><div style={{ color: 'var(--text-muted)', padding: '40px', textAlign: 'center' }}>Loading presets…</div></div>;

  return (
    <div className="presets-panel animate-fadeIn">
      <div className="presets-header">
        <div>
          <h1 className="page-title">Accessibility Presets</h1>
          <p className="page-subtitle">One-click configurations for common accessibility needs</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowSave(s => !s)}>+ Save current</button>
      </div>

      {showSave && (
        <div className="save-preset-form card animate-fadeIn">
          <div className="section-label">Save current settings as preset</div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input className="input" style={{ flex: 1, minWidth: 180 }} placeholder="Preset name…" value={newName} onChange={e => setNewName(e.target.value)} />
            <input className="input" style={{ flex: 2, minWidth: 240 }} placeholder="Description (optional)" value={newDesc} onChange={e => setNewDesc(e.target.value)} />
            <button className="btn btn-primary" onClick={handleSaveCurrent} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowSave(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Custom presets */}
      {presets.custom.length > 0 && (
        <>
          <div className="section-label">My presets</div>
          <div className="presets-grid">
            {presets.custom.map(p => (
              <PresetCard key={p._id} preset={p} onApply={() => handleApply(p.settings)} onDelete={() => handleDelete(p._id)} isCustom />
            ))}
          </div>
        </>
      )}

      {/* Built-in presets */}
      <div className="section-label">Built-in presets</div>
      <div className="presets-grid">
        {presets.builtIn.map(p => (
          <PresetCard key={p.name} preset={p} onApply={() => handleApply(p.settings)} />
        ))}
      </div>
    </div>
  );
}

function PresetCard({ preset, onApply, onDelete, isCustom }) {
  return (
    <div className="preset-card card">
      <div className="preset-header">
        <span className="preset-icon">{preset.icon || '⚙'}</span>
        {isCustom && <span className="badge badge-accent" style={{ fontSize: '10px' }}>Custom</span>}
      </div>
      <div className="preset-name">{preset.name}</div>
      {preset.description && <div className="preset-desc">{preset.description}</div>}
      <div className="preset-settings-preview">
        {Object.entries(preset.settings || {}).slice(0, 4).map(([k, v]) => (
          <div key={k} className="preset-setting-chip">{k}: <span>{String(v)}</span></div>
        ))}
        {Object.keys(preset.settings || {}).length > 4 && (
          <div className="preset-setting-chip">+{Object.keys(preset.settings).length - 4} more</div>
        )}
      </div>
      <div className="preset-actions">
        <button className="btn btn-primary" style={{ flex: 1 }} onClick={onApply}>Apply preset</button>
        {isCustom && <button className="btn btn-danger" onClick={onDelete}>✕</button>}
      </div>
    </div>
  );
}
