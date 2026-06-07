const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const AccessibilitySettingsSchema = new mongoose.Schema({
  // Visual
  fontSize: { type: Number, default: 16, min: 10, max: 36 },
  fontFamily: { type: String, default: 'default', enum: ['default', 'opendyslexic', 'atkinson', 'lexie', 'verdana', 'arial'] },
  lineHeight: { type: Number, default: 1.5, min: 1, max: 3 },
  letterSpacing: { type: Number, default: 0, min: 0, max: 10 },
  wordSpacing: { type: Number, default: 0, min: 0, max: 20 },
  contrast: { type: String, default: 'normal', enum: ['normal', 'high', 'low', 'inverted', 'yellow-black', 'black-yellow', 'blue-yellow'] },
  colorBlindMode: { type: String, default: 'none', enum: ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'] },
  cursorSize: { type: String, default: 'normal', enum: ['normal', 'large', 'xlarge'] },
  highlightLinks: { type: Boolean, default: false },
  highlightFocus: { type: Boolean, default: false },
  imageAlt: { type: Boolean, default: false },
  hideImages: { type: Boolean, default: false },
  stopAnimations: { type: Boolean, default: false },
  darkMode: { type: Boolean, default: false },
  saturation: { type: Number, default: 100, min: 0, max: 200 },

  // Cognitive
  readingGuide: { type: Boolean, default: false },
  readingMask: { type: Boolean, default: false },
  focusMode: { type: Boolean, default: false },
  simplifyLayout: { type: Boolean, default: false },
  hideAds: { type: Boolean, default: true },
  textToSpeech: { type: Boolean, default: false },
  ttsSpeed: { type: Number, default: 1.0, min: 0.5, max: 3.0 },
  ttsPitch: { type: Number, default: 1.0, min: 0.5, max: 2.0 },
  ttsVoice: { type: String, default: 'default' },

  // Motor
  keyboardNavigation: { type: Boolean, default: false },
  largeClickTargets: { type: Boolean, default: false },
  stickyKeys: { type: Boolean, default: false },

  // Layout
  pageWidth: { type: String, default: 'auto', enum: ['auto', 'narrow', 'medium', 'wide', 'full'] },
  contentAlign: { type: String, default: 'left', enum: ['left', 'center', 'justify'] },
  columnLayout: { type: Boolean, default: false },

  // Profile tag
  profileType: { type: String, default: 'custom', enum: ['custom', 'dyslexia', 'adhd', 'autism', 'low-vision', 'motor', 'elderly', 'cognitive'] }
}, { _id: false });

const PresetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  icon: String,
  settings: AccessibilitySettingsSchema,
  isDefault: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  avatar: { type: String, default: '' },
  disabilityTypes: [{ type: String, enum: ['dyslexia', 'adhd', 'autism', 'low-vision', 'color-blind', 'motor', 'cognitive', 'hearing', 'other'] }],
  currentSettings: AccessibilitySettingsSchema,
  presets: [PresetSchema],
  siteOverrides: [{
    domain: String,
    settings: AccessibilitySettingsSchema
  }],
  aiHistory: [{
    prompt: String,
    response: String,
    settingsApplied: Object,
    createdAt: { type: Date, default: Date.now }
  }],
  stats: {
    totalSessions: { type: Number, default: 0 },
    sitesVisited: { type: Number, default: 0 },
    settingsChanges: { type: Number, default: 0 },
    aiAssistanceCount: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now },
  lastLogin: Date
}, { timestamps: true });

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.currentSettings) this.currentSettings = {};
  next();
});

UserSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

UserSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', UserSchema);
