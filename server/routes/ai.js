const express = require('express');
const axios = require('axios');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

const SYSTEM_PROMPT = `You are Accessify AI, an expert accessibility assistant embedded in a universal web accessibility platform. Your role is to help users with disabilities, sensory sensitivities, and cognitive challenges configure their ideal web accessibility settings.

You understand deeply:
- Dyslexia: font readability, letter/word spacing, line height, color overlays
- ADHD: focus mode, reducing distractions, reading guides, simplifying layouts
- Autism: sensory sensitivities, animation reduction, predictable layouts, muted colors
- Low vision: contrast, font size, zoom, cursor size, image alt text
- Color blindness: color blind modes, high contrast alternatives
- Motor impairments: keyboard navigation, large click targets, sticky keys
- Cognitive challenges: simplified layouts, text-to-speech, reading guides

When a user describes their needs, respond with:
1. A warm, empathetic acknowledgment
2. A brief explanation of what you're configuring and why
3. A JSON block (MUST be valid JSON) with suggested settings changes

ALWAYS include the settings JSON at the end in this exact format:
\`\`\`json
{
  "settings": {
    // only include settings that should change from current
  },
  "explanation": "Brief friendly explanation"
}
\`\`\`

Available settings and valid values:
- fontSize: number (10-36)
- fontFamily: "default" | "opendyslexic" | "atkinson" | "lexie" | "verdana" | "arial"
- lineHeight: number (1.0-3.0)
- letterSpacing: number (0-10)
- wordSpacing: number (0-20)
- contrast: "normal" | "high" | "low" | "inverted" | "yellow-black" | "black-yellow" | "blue-yellow"
- colorBlindMode: "none" | "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia"
- cursorSize: "normal" | "large" | "xlarge"
- highlightLinks: boolean
- highlightFocus: boolean
- hideImages: boolean
- stopAnimations: boolean
- darkMode: boolean
- saturation: number (0-200)
- readingGuide: boolean
- readingMask: boolean
- focusMode: boolean
- simplifyLayout: boolean
- hideAds: boolean
- textToSpeech: boolean
- ttsSpeed: number (0.5-3.0)
- keyboardNavigation: boolean
- largeClickTargets: boolean
- pageWidth: "auto" | "narrow" | "medium" | "wide" | "full"
- contentAlign: "left" | "center" | "justify"

Be warm, knowledgeable, and empowering. Never make assumptions about limitations.`;

// AI Chat endpoint
router.post('/chat', auth, async (req, res) => {
  try {
    const { message, currentSettings, conversationHistory = [] } = req.body;

    const messages = [
      ...conversationHistory.slice(-6).map(h => ({
        role: h.role,
        content: h.content
      })),
      {
        role: 'user',
        content: `Current accessibility settings: ${JSON.stringify(currentSettings || {})}\n\nUser request: ${message}`
      }
    ];

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      }
    );

    const aiText = response.data.content[0].text;
    
    // Extract JSON settings if present
    let suggestedSettings = null;
    const jsonMatch = aiText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        suggestedSettings = parsed.settings || null;
      } catch (e) {}
    }

    // Save to AI history
    const user = await User.findById(req.user._id);
    user.aiHistory.push({ prompt: message, response: aiText, settingsApplied: suggestedSettings });
    user.stats.aiAssistanceCount += 1;
    if (user.aiHistory.length > 50) user.aiHistory = user.aiHistory.slice(-50);
    await user.save();

    res.json({ response: aiText, suggestedSettings });
  } catch (err) {
    console.error('AI Error:', err.response?.data || err.message);
    res.status(500).json({ error: 'AI service unavailable. Please check your API key.' });
  }
});

// Quick profile suggestion
router.post('/suggest-profile', auth, async (req, res) => {
  try {
    const { disabilityTypes, description } = req.body;

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 800,
        system: SYSTEM_PROMPT,
        messages: [{
          role: 'user',
          content: `User disability types: ${disabilityTypes?.join(', ') || 'not specified'}. Additional info: ${description || 'none'}. Please suggest optimal initial accessibility settings for this user. Return ONLY the JSON block with settings.`
        }]
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      }
    );

    const aiText = response.data.content[0].text;
    let suggestedSettings = null;
    const jsonMatch = aiText.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        suggestedSettings = parsed.settings || parsed;
      } catch (e) {}
    }

    res.json({ response: aiText, suggestedSettings });
  } catch (err) {
    res.status(500).json({ error: 'AI service unavailable' });
  }
});

// Get AI history
router.get('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ history: user.aiHistory || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
