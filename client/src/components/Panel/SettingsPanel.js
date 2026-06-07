import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import './SettingsPanel.css';

const Toggle = ({ checked, onChange, label, description }) => (
  <div className="setting-row">
    <div className="setting-info">
      <div className="setting-label">{label}</div>
      {description && <div className="setting-desc">{description}</div>}
    </div>
    <label className="toggle">
      <input type="checkbox" checked={!!checked} onChange={e => onChange(e.target.checked)} />
      <span className="toggle-slider" />
    </label>
  </div>
);

const Slider = ({ value, min, max, step = 1, onChange, label, unit = '' }) => (
  <div className="setting-row setting-row-col">
    <div className="setting-info" style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div className="setting-label">{label}</div>
        <div className="setting-value-badge">{value}{unit}</div>
      </div>
      <input
        type="range" className="range-input"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
      <div className="range-labels"><span>{min}{unit}</span><span>{max}{unit}</span></div>
    </div>
  </div>
);

const Select = ({ value, options, onChange, label }) => (
  <div className="setting-row">
    <div className="setting-label">{label}</div>
    <select className="setting-select" value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const FONT_FAMILIES = [
  { value: 'default', label: 'Default' },
  { value: 'opendyslexic', label: 'OpenDyslexic' },
  { value: 'atkinson', label: 'Atkinson Hyperlegible' },
  { value: 'lexie', label: 'Lexie Readable' },
  { value: 'verdana', label: 'Verdana' },
  { value: 'arial', label: 'Arial' },
];

const CONTRAST_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High Contrast' },
  { value: 'low', label: 'Low Contrast' },
  { value: 'inverted', label: 'Inverted' },
  { value: 'yellow-black', label: 'Yellow on Black' },
  { value: 'black-yellow', label: 'Black on Yellow' },
  { value: 'blue-yellow', label: 'Blue on Yellow' },
];

const COLOR_BLIND = [
  { value: 'none', label: 'None' },
  { value: 'protanopia', label: 'Protanopia (Red-Blind)' },
  { value: 'deuteranopia', label: 'Deuteranopia (Green-Blind)' },
  { value: 'tritanopia', label: 'Tritanopia (Blue-Blind)' },
  { value: 'achromatopsia', label: 'Achromatopsia (All colors)' },
];

const CURSOR_SIZES = [
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'Extra Large' },
];

const PAGE_WIDTHS = [
  { value: 'auto', label: 'Auto' },
  { value: 'narrow', label: 'Narrow (700px)' },
  { value: 'medium', label: 'Medium (900px)' },
  { value: 'wide', label: 'Wide (1200px)' },
  { value: 'full', label: 'Full Width' },
];

const ALIGN_OPTIONS = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'justify', label: 'Justified' },
];

const CATEGORIES = ['Visual', 'Text', 'Cognitive', 'Motor', 'Layout'];

export default function SettingsPanel() {
  const { settings, updateSettings } = useAuth();
  const [activeTab, setActiveTab] = useState('Visual');
  const [saving, setSaving] = useState(false);

  const s = settings || {};

  const set = async (key, value) => {
    setSaving(true);
    await updateSettings({ [key]: value });
    setSaving(false);
  };

  const resetAll = async () => {
    if (!window.confirm('Reset all accessibility settings to defaults?')) return;
    await updateSettings({
      fontSize: 16, fontFamily: 'default', lineHeight: 1.5, letterSpacing: 0, wordSpacing: 0,
      contrast: 'normal', colorBlindMode: 'none', cursorSize: 'normal', darkMode: false,
      saturation: 100, highlightLinks: false, highlightFocus: false, hideImages: false,
      stopAnimations: false, readingGuide: false, readingMask: false, focusMode: false,
      simplifyLayout: false, hideAds: true, textToSpeech: false, ttsSpeed: 1,
      keyboardNavigation: false, largeClickTargets: false, stickyKeys: false,
      pageWidth: 'auto', contentAlign: 'left'
    });
    toast.success('Settings reset to defaults');
  };

  return (
    <div className="settings-panel animate-fadeIn">
      <div className="settings-header">
        <div>
          <h1 className="page-title">Accessibility Settings</h1>
          <p className="page-subtitle">Configure your personalized web experience</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {saving && <span className="saving-indicator">Saving…</span>}
          <button className="btn btn-danger" onClick={resetAll}>Reset all</button>
        </div>
      </div>

      <div className="settings-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`settings-tab ${activeTab === cat ? 'active' : ''}`}
            onClick={() => setActiveTab(cat)}
          >{cat}</button>
        ))}
      </div>

      <div className="settings-content card">
        {activeTab === 'Visual' && (
          <div className="settings-section">
            <div className="section-label">Display</div>
            <Toggle checked={s.darkMode} onChange={v => set('darkMode', v)} label="Dark Mode" description="Use dark color scheme" />
            <Select value={s.contrast || 'normal'} options={CONTRAST_OPTIONS} onChange={v => set('contrast', v)} label="Contrast Mode" />
            <Select value={s.colorBlindMode || 'none'} options={COLOR_BLIND} onChange={v => set('colorBlindMode', v)} label="Color Blind Mode" />
            <Slider value={s.saturation ?? 100} min={0} max={200} onChange={v => set('saturation', v)} label="Color Saturation" unit="%" />

            <hr className="divider" />
            <div className="section-label">Visual aids</div>
            <Toggle checked={s.highlightLinks} onChange={v => set('highlightLinks', v)} label="Highlight Links" description="Make links stand out visually" />
            <Toggle checked={s.highlightFocus} onChange={v => set('highlightFocus', v)} label="Highlight Focus" description="Enhanced keyboard focus indicator" />
            <Toggle checked={s.hideImages} onChange={v => set('hideImages', v)} label="Hide Images" description="Replace images with alt text" />
            <Toggle checked={s.stopAnimations} onChange={v => set('stopAnimations', v)} label="Stop Animations" description="Disable all CSS animations and transitions" />
            <Select value={s.cursorSize || 'normal'} options={CURSOR_SIZES} onChange={v => set('cursorSize', v)} label="Cursor Size" />
          </div>
        )}

        {activeTab === 'Text' && (
          <div className="settings-section">
            <div className="section-label">Typography</div>
            <Select value={s.fontFamily || 'default'} options={FONT_FAMILIES} onChange={v => set('fontFamily', v)} label="Font Family" />
            <Slider value={s.fontSize ?? 16} min={10} max={36} onChange={v => set('fontSize', v)} label="Font Size" unit="px" />
            <Slider value={s.lineHeight ?? 1.5} min={1} max={3} step={0.1} onChange={v => set('lineHeight', v)} label="Line Height" />
            <Slider value={s.letterSpacing ?? 0} min={0} max={10} step={0.5} onChange={v => set('letterSpacing', v)} label="Letter Spacing" unit="px" />
            <Slider value={s.wordSpacing ?? 0} min={0} max={20} step={1} onChange={v => set('wordSpacing', v)} label="Word Spacing" unit="px" />

            <hr className="divider" />
            <div className="section-label">Text to speech</div>
            <Toggle checked={s.textToSpeech} onChange={v => set('textToSpeech', v)} label="Text to Speech" description="Enable TTS on selected text" />
            {s.textToSpeech && (
              <>
                <Slider value={s.ttsSpeed ?? 1} min={0.5} max={3} step={0.1} onChange={v => set('ttsSpeed', v)} label="TTS Speed" unit="x" />
                <Slider value={s.ttsPitch ?? 1} min={0.5} max={2} step={0.1} onChange={v => set('ttsPitch', v)} label="TTS Pitch" unit="x" />
              </>
            )}
          </div>
        )}

        {activeTab === 'Cognitive' && (
          <div className="settings-section">
            <div className="section-label">Focus & reading</div>
            <Toggle checked={s.readingGuide} onChange={v => set('readingGuide', v)} label="Reading Guide" description="Horizontal line following mouse cursor" />
            <Toggle checked={s.readingMask} onChange={v => set('readingMask', v)} label="Reading Mask" description="Dim everything except current line" />
            <Toggle checked={s.focusMode} onChange={v => set('focusMode', v)} label="Focus Mode" description="Highlight the element you're hovering" />

            <hr className="divider" />
            <div className="section-label">Content</div>
            <Toggle checked={s.simplifyLayout} onChange={v => set('simplifyLayout', v)} label="Simplify Layout" description="Strip complex layouts to single column" />
            <Toggle checked={s.hideAds} onChange={v => set('hideAds', v)} label="Hide Ads" description="Block common advertisement patterns" />
          </div>
        )}

        {activeTab === 'Motor' && (
          <div className="settings-section">
            <div className="section-label">Motor accessibility</div>
            <Toggle checked={s.keyboardNavigation} onChange={v => set('keyboardNavigation', v)} label="Enhanced Keyboard Nav" description="Improved keyboard-only navigation support" />
            <Toggle checked={s.largeClickTargets} onChange={v => set('largeClickTargets', v)} label="Large Click Targets" description="Increase size of all clickable elements" />
            <Toggle checked={s.stickyKeys} onChange={v => set('stickyKeys', v)} label="Sticky Keys" description="Support for sequential keyboard shortcuts" />
          </div>
        )}

        {activeTab === 'Layout' && (
          <div className="settings-section">
            <div className="section-label">Page layout</div>
            <Select value={s.pageWidth || 'auto'} options={PAGE_WIDTHS} onChange={v => set('pageWidth', v)} label="Max Page Width" />
            <Select value={s.contentAlign || 'left'} options={ALIGN_OPTIONS} onChange={v => set('contentAlign', v)} label="Text Alignment" />
          </div>
        )}
      </div>
    </div>
  );
}
