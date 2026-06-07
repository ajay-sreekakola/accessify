const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get full profile
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile info
router.put('/', auth, async (req, res) => {
  try {
    const { name, disabilityTypes, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, disabilityTypes, avatar },
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update accessibility settings
router.put('/settings', auth, async (req, res) => {
  try {
    const { settings } = req.body;
    const user = await User.findById(req.user._id);
    user.currentSettings = { ...user.currentSettings?.toObject(), ...settings };
    user.stats.settingsChanges += 1;
    await user.save();
    res.json({ settings: user.currentSettings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get settings (for browser extension)
router.get('/settings', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ settings: user.currentSettings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get settings for specific domain
router.get('/settings/:domain', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const override = user.siteOverrides?.find(o => o.domain === req.params.domain);
    res.json({ settings: override?.settings || user.currentSettings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save site-specific override
router.put('/settings/:domain', auth, async (req, res) => {
  try {
    const { settings } = req.body;
    const user = await User.findById(req.user._id);
    if (!user.siteOverrides) user.siteOverrides = [];
    const idx = user.siteOverrides.findIndex(o => o.domain === req.params.domain);
    if (idx >= 0) user.siteOverrides[idx].settings = settings;
    else user.siteOverrides.push({ domain: req.params.domain, settings });
    user.stats.sitesVisited += 1;
    await user.save();
    res.json({ message: 'Site override saved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get stats
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ stats: user.stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
