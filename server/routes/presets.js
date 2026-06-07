const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Built-in presets
const BUILT_IN_PRESETS = [
  {
    name: 'Dyslexia Friendly',
    description: 'OpenDyslexic font, increased spacing, warm background',
    icon: '📖',
    settings: { fontFamily: 'opendyslexic', fontSize: 18, lineHeight: 2, letterSpacing: 2, wordSpacing: 8, contrast: 'normal', darkMode: false, readingGuide: true, contentAlign: 'left' }
  },
  {
    name: 'ADHD Focus',
    description: 'Minimal distractions, focus mode, reading guide',
    icon: '🎯',
    settings: { focusMode: true, hideAds: true, simplifyLayout: true, readingGuide: true, stopAnimations: true, fontSize: 17, lineHeight: 1.8 }
  },
  {
    name: 'Autism Comfort',
    description: 'Muted colors, no animations, predictable layout',
    icon: '🌊',
    settings: { stopAnimations: true, saturation: 60, contrast: 'low', hideAds: true, simplifyLayout: true, fontSize: 16, lineHeight: 1.7 }
  },
  {
    name: 'Low Vision',
    description: 'Large text, high contrast, large cursor',
    icon: '👁️',
    settings: { fontSize: 24, contrast: 'high', cursorSize: 'xlarge', highlightLinks: true, highlightFocus: true, imageAlt: true, lineHeight: 2 }
  },
  {
    name: 'Motor Accessibility',
    description: 'Large targets, keyboard navigation, sticky keys',
    icon: '♿',
    settings: { keyboardNavigation: true, largeClickTargets: true, stickyKeys: true, cursorSize: 'large', fontSize: 18 }
  },
  {
    name: 'Dark & Calm',
    description: 'Dark mode, reduced brightness, no animations',
    icon: '🌙',
    settings: { darkMode: true, stopAnimations: true, saturation: 70, contrast: 'low', fontSize: 16 }
  },
  {
    name: 'Senior Friendly',
    description: 'Larger text, high contrast, simplified layout',
    icon: '👴',
    settings: { fontSize: 22, contrast: 'high', cursorSize: 'large', simplifyLayout: true, lineHeight: 1.9, wordSpacing: 5, textToSpeech: false }
  },
  {
    name: 'Color Blind (Protanopia)',
    description: 'Corrected colors for red-green color blindness',
    icon: '🎨',
    settings: { colorBlindMode: 'protanopia', highlightLinks: true, contrast: 'high' }
  }
];

// Get all presets (built-in + user's)
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ builtIn: BUILT_IN_PRESETS, custom: user.presets || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save custom preset
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, icon, settings } = req.body;
    const user = await User.findById(req.user._id);
    if (!user.presets) user.presets = [];
    user.presets.push({ name, description, icon: icon || '⚙️', settings });
    await user.save();
    res.status(201).json({ presets: user.presets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete custom preset
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.presets = user.presets.filter(p => p._id.toString() !== req.params.id);
    await user.save();
    res.json({ message: 'Preset deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
