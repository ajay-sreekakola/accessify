# Accessify — Universal AI-Powered Web Accessibility Platform

> Empowering users with disabilities to reshape any webpage in real time using AI-driven accessibility settings.

![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20AI-7c6ef9?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-4ecdc4?style=flat-square)

---

## 🌟 Overview

Accessify is a full-stack universal accessibility platform that lets users with **Dyslexia, ADHD, Autism, Low Vision, Color Blindness, Motor Impairments**, and other conditions configure their ideal web experience — and apply those settings to **any website** via a browser extension.

### Key Features

| Feature | Description |
|---|---|
| 🤖 **AI Assistant** | Natural language AI understands your needs and configures settings automatically |
| ⚡ **Real-Time Preview** | Live preview of all accessibility changes |
| 🧩 **Browser Extension** | Applies settings to every website automatically |
| 🎨 **Presets** | 8 built-in presets + unlimited custom saves |
| 📖 **Reading Guide** | Cursor-following line guide for focus |
| 🎭 **Reading Mask** | Dims everything except current reading line |
| 🔊 **Text-to-Speech** | Read selected text aloud |
| 🌈 **Color Blind Modes** | Protanopia, Deuteranopia, Tritanopia, Achromatopsia |
| ♿ **Motor Support** | Large click targets, keyboard nav, sticky keys |
| 🚫 **Ad Blocking** | Removes common advertisement patterns |

---

## 🏗️ Architecture

```
accessify/
├── server/          # Express + MongoDB API
│   ├── models/      # User schema with accessibility settings
│   ├── routes/      # auth, profile, ai, presets
│   └── index.js     # Entry point
├── client/          # React dashboard (CRA)
│   └── src/
│       ├── components/  # Dashboard, Panel, Preview
│       ├── context/     # AuthContext with settings sync
│       └── pages/       # Login, Register, Onboarding, Dashboard
└── extension/       # Chrome/Firefox MV3 extension
    ├── manifest.json
    ├── background.js    # Service worker
    ├── content.js       # CSS injection engine
    ├── popup.html/js/css
    └── icons/
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- AI API key

---

### 1. Server Setup

```bash
cd server
cp .env.example .env
# Edit .env — set MONGO_URI and AI_API_KEY
npm install
npm run dev
# Server runs on http://localhost:5000
```

**Server `.env`:**
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/accessify
JWT_SECRET=your_super_secret_key_change_this
ANTHROPIC_API_KEY=your_api_key_here
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

---

### 2. Client Setup

```bash
cd client
cp .env.example .env
npm install
npm start
# Dashboard runs on http://localhost:3000
```

---

### 3. Browser Extension Setup

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer Mode** (top right)
3. Click **Load unpacked**
4. Select the `accessify/extension/` folder
5. The Accessify icon appears in your toolbar

**Connecting the extension:**
1. Open the React dashboard at `http://localhost:3000`
2. Log in or register
3. Go to Account page → Copy your token
4. Click the Accessify extension icon → paste token → Connect

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Profile & Settings
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile/settings` | Get user settings |
| PUT | `/api/profile/settings` | Update settings |
| GET | `/api/profile/settings/:domain` | Get site-specific settings |
| PUT | `/api/profile/settings/:domain` | Save site override |

### AI
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/ai/chat` | Chat with accessibility AI |
| POST | `/api/ai/suggest-profile` | Get AI profile suggestion |
| GET | `/api/ai/history` | Get AI chat history |

### Presets
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/presets` | Get all presets |
| POST | `/api/presets` | Save custom preset |
| DELETE | `/api/presets/:id` | Delete custom preset |

---

## ⚙️ Accessibility Settings Reference

```json
{
  "fontSize": 16,
  "fontFamily": "opendyslexic | atkinson | lexie | verdana | arial | default",
  "lineHeight": 1.5,
  "letterSpacing": 0,
  "wordSpacing": 0,
  "contrast": "normal | high | low | inverted | yellow-black | black-yellow | blue-yellow",
  "colorBlindMode": "none | protanopia | deuteranopia | tritanopia | achromatopsia",
  "cursorSize": "normal | large | xlarge",
  "darkMode": false,
  "saturation": 100,
  "highlightLinks": false,
  "highlightFocus": false,
  "hideImages": false,
  "stopAnimations": false,
  "readingGuide": false,
  "readingMask": false,
  "focusMode": false,
  "simplifyLayout": false,
  "hideAds": true,
  "textToSpeech": false,
  "ttsSpeed": 1.0,
  "ttsPitch": 1.0,
  "keyboardNavigation": false,
  "largeClickTargets": false,
  "stickyKeys": false,
  "pageWidth": "auto | narrow | medium | wide | full",
  "contentAlign": "left | center | justify"
}
```

---

## 🤖 AI Integration

The AI assistant uses a large language model via REST API. It:

1. Understands natural language descriptions of accessibility needs
2. Maps them to concrete settings changes
3. Returns a JSON block with the configuration
4. The dashboard auto-parses and offers to apply suggestions

**Example interaction:**
```
User: "I have dyslexia and bright screens give me headaches"

AI: I'll configure OpenDyslexic font for better readability, increase 
spacing, add a reading guide, and enable a warm low-contrast color 
scheme to reduce eye strain.

[Suggests: fontFamily="opendyslexic", fontSize=18, lineHeight=2,
 letterSpacing=2, contrast="low", readingGuide=true, darkMode=true]
```

---

## 🧩 Extension — How It Works

1. **background.js** (service worker) — fetches settings from API, injects into tabs
2. **content.js** — generates dynamic CSS from settings, injects `<style>` tag
3. **popup.html/js** — auth UI, quick toggles, font size control
4. Settings sync on: tab load, manual sync, quick-toggle change

### Content Script CSS Engine

The engine translates settings into precise CSS overrides:
- Typography: font-family, size, line-height, spacing
- Contrast: filter-based and color-override modes
- Color blindness: SVG feColorMatrix filters
- Reading guide: fixed-position line following mouse
- Reading mask: two overlays dimming above/below cursor line
- TTS: `SpeechSynthesis` API on text selection

---

## 🔧 Development

```bash
# Run everything concurrently
npm install
npm run dev
```

### Adding a new setting

1. Add field to `server/models/User.js` → `AccessibilitySettingsSchema`
2. Add CSS generation in `extension/content.js` → `buildCSS()`
3. Add UI control in `client/src/components/Panel/SettingsPanel.js`
4. Update AI system prompt in `server/routes/ai.js` with new setting

---

## 🏥 Built-in Preset Profiles

| Preset | Description |
|---|---|
| 📖 Dyslexia Friendly | OpenDyslexic font, max spacing, reading guide |
| 🎯 ADHD Focus | Focus mode, no ads, simplified layout, reading guide |
| 🌊 Autism Comfort | Muted colors, no animations, minimal stimulation |
| 👁️ Low Vision | 24px font, high contrast, XL cursor, link highlight |
| ♿ Motor Accessibility | Large targets, keyboard nav, sticky keys |
| 🌙 Dark & Calm | Dark mode, reduced saturation, no animations |
| 👴 Senior Friendly | Large text, high contrast, simplified layout |
| 🎨 Color Blind (Protanopia) | Corrected color matrix for red-green blindness |

---

## 📄 License

MIT — free to use, modify, and distribute.

---

*Built with ❤️ for universal web accessibility*
