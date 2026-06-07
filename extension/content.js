// Accessify Content Script — injected into every webpage
(function () {
  'use strict';

  let currentSettings = null;
  let styleEl = null;
  let readingGuideEl = null;
  let readingMaskEl = null;

  // ─── CSS generation ────────────────────────────────────────────────────────

  const FONT_STACKS = {
    opendyslexic: '"OpenDyslexic", "Comic Sans MS", cursive',
    atkinson: '"Atkinson Hyperlegible", Arial, sans-serif',
    lexie: '"Lexie Readable", Arial, sans-serif',
    verdana: 'Verdana, Geneva, sans-serif',
    arial: 'Arial, Helvetica, sans-serif',
    default: null,
  };

  const CONTRAST_CSS = {
    high: `html { filter: contrast(1.4) brightness(1.1) !important; }`,
    low: `html { filter: contrast(0.8) brightness(0.95) !important; }`,
    inverted: `html { filter: invert(1) hue-rotate(180deg) !important; } img, video, svg { filter: invert(1) hue-rotate(180deg) !important; }`,
    'yellow-black': `html { background: #000 !important; } body, body * { background-color: transparent !important; color: #ffff00 !important; } a { color: #ffaa00 !important; }`,
    'black-yellow': `html { background: #ffff00 !important; } body, body * { background-color: transparent !important; color: #000 !important; } a { color: #00008b !important; }`,
    'blue-yellow': `html { background: #ffff00 !important; } body, body * { background-color: transparent !important; color: #00008b !important; } a { color: #0000aa !important; }`,
    normal: '',
  };

  const COLOR_BLIND_CSS = {
    protanopia: `html { filter: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><filter id='p'><feColorMatrix type='matrix' values='0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0'/></filter></svg>#p") !important; }`,
    deuteranopia: `html { filter: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><filter id='d'><feColorMatrix type='matrix' values='0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0'/></filter></svg>#d") !important; }`,
    tritanopia: `html { filter: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><filter id='t'><feColorMatrix type='matrix' values='0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0'/></filter></svg>#t") !important; }`,
    achromatopsia: `html { filter: grayscale(100%) !important; }`,
    none: '',
  };

  function buildCSS(s) {
    if (!s) return '';
    const lines = [];

    // Base typography
    const fontStack = FONT_STACKS[s.fontFamily];
    if (fontStack) lines.push(`* { font-family: ${fontStack} !important; }`);
    if (s.fontSize && s.fontSize !== 16) lines.push(`body, body p, body li, body td, body span, body div { font-size: ${s.fontSize}px !important; }`);
    if (s.lineHeight && s.lineHeight !== 1.5) lines.push(`body, body * { line-height: ${s.lineHeight} !important; }`);
    if (s.letterSpacing) lines.push(`body, body * { letter-spacing: ${s.letterSpacing}px !important; }`);
    if (s.wordSpacing) lines.push(`body, body * { word-spacing: ${s.wordSpacing}px !important; }`);
    if (s.contentAlign && s.contentAlign !== 'left') lines.push(`body, p, li, td, div { text-align: ${s.contentAlign} !important; }`);

    // Saturation
    if (s.saturation !== undefined && s.saturation !== 100) {
      lines.push(`html { filter: saturate(${s.saturation}%) !important; }`);
    }

    // Contrast (overrides saturation if set)
    if (s.contrast && s.contrast !== 'normal') lines.push(CONTRAST_CSS[s.contrast] || '');

    // Color blind mode
    if (s.colorBlindMode && s.colorBlindMode !== 'none') lines.push(COLOR_BLIND_CSS[s.colorBlindMode] || '');

    // Dark mode
    if (s.darkMode) {
      lines.push(`
        html { background: #0a0a14 !important; }
        body { background: #0a0a14 !important; color: #e8e8f8 !important; }
        body * { background-color: transparent !important; color: inherit !important; border-color: #2a2a4a !important; }
        img, video, canvas, svg { opacity: 0.85; }
        input, textarea, select { background: #1a1a2e !important; color: #e8e8f8 !important; border-color: #2a2a4a !important; }
      `);
    }

    // Highlight links
    if (s.highlightLinks) {
      lines.push(`
        a, a * {
          text-decoration: underline !important;
          text-underline-offset: 3px !important;
          background: rgba(124, 110, 249, 0.12) !important;
          outline: 1px solid rgba(124, 110, 249, 0.4) !important;
          border-radius: 2px !important;
          padding: 0 2px !important;
        }
      `);
    }

    // Focus highlight
    if (s.highlightFocus) {
      lines.push(`
        *:focus, *:focus-visible {
          outline: 3px solid #7c6ef9 !important;
          outline-offset: 3px !important;
          box-shadow: 0 0 0 5px rgba(124, 110, 249, 0.25) !important;
        }
      `);
    }

    // Stop animations
    if (s.stopAnimations) {
      lines.push(`
        *, *::before, *::after {
          animation: none !important;
          animation-duration: 0s !important;
          transition: none !important;
          transition-duration: 0s !important;
        }
        video { display: none !important; }
      `);
    }

    // Hide images
    if (s.hideImages) lines.push(`img, picture, figure { visibility: hidden !important; }`);

    // Hide ads
    if (s.hideAds) {
      lines.push(`
        [class*="ad-"], [id*="ad-"], [class*="advertisement"], [id*="advertisement"],
        [class*="banner"], [data-ad], [data-ad-unit], iframe[src*="ads"],
        iframe[src*="doubleclick"], .adsbygoogle, ins.adsbygoogle,
        [class*="sponsored"], [id*="sponsor"] {
          display: none !important;
        }
      `);
    }

    // Large click targets
    if (s.largeClickTargets) {
      lines.push(`
        button, a, input[type="button"], input[type="submit"], input[type="checkbox"], input[type="radio"],
        select, label[for] {
          min-height: 48px !important;
          min-width: 48px !important;
          padding: 10px 16px !important;
          cursor: pointer !important;
        }
      `);
    }

    // Simplify layout
    if (s.simplifyLayout) {
      lines.push(`
        body { max-width: 800px !important; margin: 0 auto !important; padding: 20px !important; }
        .sidebar, aside, [class*="sidebar"], [role="complementary"] { display: none !important; }
        [class*="popup"], [class*="modal"], [class*="overlay"]:not(body) { display: none !important; }
        * { float: none !important; }
      `);
    }

    // Page width
    const widthMap = { narrow: '700px', medium: '900px', wide: '1200px', full: '100%' };
    if (s.pageWidth && s.pageWidth !== 'auto' && widthMap[s.pageWidth]) {
      lines.push(`body { max-width: ${widthMap[s.pageWidth]} !important; margin: 0 auto !important; }`);
    }

    // Focus mode (highlight hovered element)
    if (s.focusMode) {
      lines.push(`
        *:hover {
          outline: 2px solid rgba(124, 110, 249, 0.6) !important;
          outline-offset: 2px !important;
        }
      `);
    }

    // Cursor size
    if (s.cursorSize === 'large') lines.push(`*, *:hover { cursor: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="6" cy="6" r="5" fill="black" stroke="white" stroke-width="2"/></svg>') 6 6, auto !important; }`);
    if (s.cursorSize === 'xlarge') lines.push(`html { cursor: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><circle cx="8" cy="8" r="7" fill="black" stroke="white" stroke-width="2"/></svg>') 8 8, auto !important; }`);

    return lines.join('\n');
  }

  // ─── DOM helpers ────────────────────────────────────────────────────────────

  function injectStyles(css) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'accessify-styles';
      styleEl.setAttribute('data-accessify', 'true');
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = css;
  }

  function removeStyles() {
    if (styleEl) { styleEl.remove(); styleEl = null; }
    removeReadingGuide();
    removeReadingMask();
  }

  // ─── Reading guide ───────────────────────────────────────────────────────────

  function createReadingGuide() {
    if (readingGuideEl) return;
    readingGuideEl = document.createElement('div');
    readingGuideEl.id = 'accessify-reading-guide';
    readingGuideEl.style.cssText = `
      position: fixed; left: 0; right: 0; height: 2px; pointer-events: none;
      background: rgba(124, 110, 249, 0.7); z-index: 999999;
      box-shadow: 0 0 10px rgba(124, 110, 249, 0.4);
      transition: top 50ms linear;
    `;
    document.body.appendChild(readingGuideEl);
    document.addEventListener('mousemove', updateReadingGuide);
  }

  function updateReadingGuide(e) {
    if (readingGuideEl) readingGuideEl.style.top = e.clientY + 'px';
  }

  function removeReadingGuide() {
    if (readingGuideEl) { readingGuideEl.remove(); readingGuideEl = null; }
    document.removeEventListener('mousemove', updateReadingGuide);
  }

  // ─── Reading mask ────────────────────────────────────────────────────────────

  function createReadingMask() {
    if (readingMaskEl) return;
    readingMaskEl = document.createElement('div');
    readingMaskEl.id = 'accessify-reading-mask';
    readingMaskEl.style.cssText = `
      position: fixed; inset: 0; pointer-events: none; z-index: 999998;
      background: transparent;
    `;
    const topMask = document.createElement('div');
    topMask.style.cssText = `position:absolute;left:0;right:0;top:0;background:rgba(0,0,0,0.6);`;
    const bottomMask = document.createElement('div');
    bottomMask.style.cssText = `position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);`;
    readingMaskEl.appendChild(topMask);
    readingMaskEl.appendChild(bottomMask);
    document.body.appendChild(readingMaskEl);

    document.addEventListener('mousemove', (e) => {
      if (!readingMaskEl) return;
      const lineH = parseInt(currentSettings?.fontSize || 16) * (currentSettings?.lineHeight || 1.5) + 4;
      const y = e.clientY;
      topMask.style.height = Math.max(0, y - lineH) + 'px';
      bottomMask.style.top = (y + lineH) + 'px';
      bottomMask.style.height = (window.innerHeight - y - lineH) + 'px';
    });
  }

  function removeReadingMask() {
    if (readingMaskEl) { readingMaskEl.remove(); readingMaskEl = null; }
  }

  // ─── TTS ─────────────────────────────────────────────────────────────────────

  function setupTTS(s) {
    if (!s.textToSpeech) return;
    document.addEventListener('mouseup', () => {
      const selected = window.getSelection()?.toString().trim();
      if (!selected || selected.length < 2) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(selected);
      utterance.rate = s.ttsSpeed || 1;
      utterance.pitch = s.ttsPitch || 1;
      window.speechSynthesis.speak(utterance);
    });
  }

  // ─── Keyboard navigation ────────────────────────────────────────────────────

  function setupKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('accessify-keyboard-nav');
      }
    });
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('accessify-keyboard-nav');
    });
  }

  // ─── Apply settings ─────────────────────────────────────────────────────────

  function applySettings(s) {
    currentSettings = s;
    if (!s) { removeStyles(); return; }

    const css = buildCSS(s);
    injectStyles(css);

    // Reading guide
    if (s.readingGuide) createReadingGuide();
    else removeReadingGuide();

    // Reading mask
    if (s.readingMask) createReadingMask();
    else removeReadingMask();

    // TTS
    setupTTS(s);

    // Keyboard nav
    if (s.keyboardNavigation) setupKeyboardNav();
  }

  // ─── Init ────────────────────────────────────────────────────────────────────

  // Load from extension storage
  chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response?.enabled && response?.settings) {
      applySettings(response.settings);
    }
  });

  // Listen for real-time updates
  window.addEventListener('accessify:update', (e) => {
    applySettings(e.detail);
  });

  // Also listen for direct messages from popup
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'APPLY_SETTINGS') applySettings(msg.settings);
    if (msg.type === 'DISABLE') removeStyles();
  });

})();
