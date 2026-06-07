import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import './PreviewPanel.css';

const FONT_MAP = {
  opendyslexic: '"OpenDyslexic", cursive',
  atkinson: '"Atkinson Hyperlegible", sans-serif',
  lexie: '"Lexie Readable", sans-serif',
  verdana: 'Verdana, sans-serif',
  arial: 'Arial, sans-serif',
  default: 'inherit',
};

const CONTRAST_STYLES = {
  high: { background: '#000', color: '#fff' },
  low: { background: '#f5f0e8', color: '#444', filter: 'contrast(0.8)' },
  inverted: { filter: 'invert(1) hue-rotate(180deg)' },
  'yellow-black': { background: '#000', color: '#ffff00' },
  'black-yellow': { background: '#ffff00', color: '#000' },
  'blue-yellow': { background: '#ffff00', color: '#00008b' },
  normal: {},
};

const COLOR_BLIND_FILTERS = {
  protanopia: 'url(#protanopia)',
  deuteranopia: 'url(#deuteranopia)',
  tritanopia: 'url(#tritanopia)',
  achromatopsia: 'grayscale(100%)',
  none: 'none',
};

export default function PreviewPanel() {
  const { settings } = useAuth();
  const s = settings || {};

  const previewStyle = useMemo(() => {
    const contrastStyle = CONTRAST_STYLES[s.contrast] || {};
    return {
      fontFamily: FONT_MAP[s.fontFamily] || 'inherit',
      fontSize: `${s.fontSize || 16}px`,
      lineHeight: s.lineHeight || 1.5,
      letterSpacing: `${s.letterSpacing || 0}px`,
      wordSpacing: `${s.wordSpacing || 0}px`,
      filter: [
        s.saturation !== undefined && s.saturation !== 100 ? `saturate(${s.saturation}%)` : '',
        COLOR_BLIND_FILTERS[s.colorBlindMode] !== 'none' ? COLOR_BLIND_FILTERS[s.colorBlindMode] || '' : '',
      ].filter(Boolean).join(' ') || undefined,
      ...contrastStyle,
      background: s.darkMode && !contrastStyle.background ? '#0a0a14' : contrastStyle.background,
      color: s.darkMode && !contrastStyle.color ? '#e8e8f8' : contrastStyle.color,
      textAlign: s.contentAlign || 'left',
    };
  }, [s]);

  const linkStyle = s.highlightLinks ? {
    borderBottom: '3px solid #7c6ef9',
    background: 'rgba(124, 110, 249, 0.15)',
    padding: '0 2px',
    borderRadius: '2px',
  } : {};

  const imgStyle = s.hideImages ? { display: 'none' } : {};

  return (
    <div className="preview-panel animate-fadeIn">
      <div>
        <h1 className="page-title">Live Preview</h1>
        <p className="page-subtitle">See how your accessibility settings affect web content</p>
      </div>

      {/* SVG filters for color blindness */}
      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <filter id="protanopia">
            <feColorMatrix type="matrix" values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0" />
          </filter>
          <filter id="deuteranopia">
            <feColorMatrix type="matrix" values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0" />
          </filter>
          <filter id="tritanopia">
            <feColorMatrix type="matrix" values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0" />
          </filter>
        </defs>
      </svg>

      <div className="preview-grid">
        {/* Article preview */}
        <div className="preview-section">
          <div className="preview-label">Article / Blog Post</div>
          <div className="preview-window" style={previewStyle}>
            {s.stopAnimations && <style>{`* { animation: none !important; transition: none !important; }`}</style>}
            <div className="preview-article">
              <img
                src="https://picsum.photos/600/200?grayscale"
                alt="Mountain landscape — a scenic view of snow-capped peaks at sunset"
                className="preview-img"
                style={imgStyle}
              />
              {s.hideImages && <div className="alt-text-box">📷 Mountain landscape — a scenic view of snow-capped peaks at sunset</div>}
              <h2 className="preview-h2">Understanding Web Accessibility</h2>
              <p>Web accessibility means that <a href="#!" style={linkStyle}>websites and digital tools</a> are designed so that people with disabilities can use them. Accessibility affects people with visual, motor, auditory, speech, or cognitive disabilities.</p>
              <p>When sites are built with accessibility in mind, all users benefit — including people using <a href="#!" style={linkStyle}>mobile devices</a>, older people, people with temporary disabilities, and those with slow internet connections.</p>
              <blockquote className="preview-quote">"The power of the Web is in its universality. Access by everyone regardless of disability is an essential aspect." — Tim Berners-Lee</blockquote>
            </div>
          </div>
        </div>

        {/* Form preview */}
        <div className="preview-section">
          <div className="preview-label">Form / Interactive</div>
          <div className="preview-window" style={previewStyle}>
            <div className="preview-form">
              <h3>Contact Us</h3>
              <div className="preview-field">
                <label>Your name</label>
                <input
                  type="text"
                  defaultValue="Alex Johnson"
                  className="preview-input"
                  style={{
                    fontSize: 'inherit',
                    fontFamily: 'inherit',
                    padding: s.largeClickTargets ? '14px' : '8px 12px',
                    border: s.highlightFocus ? '2px solid #7c6ef9' : '1px solid #333',
                  }}
                />
              </div>
              <div className="preview-field">
                <label>Message</label>
                <textarea
                  className="preview-input"
                  rows={3}
                  defaultValue="I wanted to reach out about your accessibility features..."
                  style={{
                    fontSize: 'inherit',
                    fontFamily: 'inherit',
                    padding: s.largeClickTargets ? '14px' : '8px 12px',
                  }}
                />
              </div>
              <button
                className="preview-btn"
                style={{
                  padding: s.largeClickTargets ? '16px 32px' : '10px 20px',
                  fontSize: 'inherit',
                  fontFamily: 'inherit',
                }}
              >
                Send message
              </button>
            </div>
          </div>
        </div>

        {/* Navigation preview */}
        <div className="preview-section">
          <div className="preview-label">Navigation / Layout</div>
          <div className="preview-window" style={{ ...previewStyle, padding: 0 }}>
            <div className="preview-nav" style={{ background: s.darkMode ? '#111' : '#1a1a2e', padding: '14px 20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
              <strong style={{ color: '#7c6ef9' }}>BrandLogo</strong>
              {['Home', 'About', 'Services', 'Contact'].map(n => (
                <a key={n} href="#!" style={{ ...linkStyle, color: s.highlightLinks ? undefined : '#ccc', fontSize: 'inherit', textDecoration: 'none' }}>{n}</a>
              ))}
            </div>
            <div style={{ padding: '20px', maxWidth: s.pageWidth !== 'auto' ? { narrow: '700px', medium: '900px', wide: '1200px', full: '100%' }[s.pageWidth] : undefined }}>
              <h3 style={{ marginBottom: 12 }}>Page Content</h3>
              <p>This text demonstrates how your layout settings affect content width and alignment.</p>
              <div style={{ display: 'flex', gap: '12px', marginTop: 16, flexWrap: 'wrap' }}>
                {['Button A', 'Button B', 'Button C'].map(b => (
                  <button key={b} style={{
                    padding: s.largeClickTargets ? '14px 24px' : '8px 16px',
                    background: '#7c6ef9',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: 'inherit',
                    fontFamily: 'inherit',
                    cursor: 'pointer',
                  }}>{b}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Active settings summary */}
        <div className="preview-section">
          <div className="preview-label">Applied settings</div>
          <div className="settings-summary card">
            {[
              { key: 'Font', val: s.fontFamily || 'default' },
              { key: 'Size', val: `${s.fontSize || 16}px` },
              { key: 'Line height', val: s.lineHeight || 1.5 },
              { key: 'Contrast', val: s.contrast || 'normal' },
              { key: 'Dark mode', val: s.darkMode ? 'On' : 'Off' },
              { key: 'Color blind', val: s.colorBlindMode || 'none' },
              { key: 'Animations', val: s.stopAnimations ? 'Stopped' : 'Normal' },
              { key: 'Reading guide', val: s.readingGuide ? 'On' : 'Off' },
              { key: 'TTS', val: s.textToSpeech ? 'On' : 'Off' },
              { key: 'Large targets', val: s.largeClickTargets ? 'On' : 'Off' },
            ].map(r => (
              <div key={r.key} className="summary-row">
                <span>{r.key}</span>
                <span className="summary-val">{r.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
