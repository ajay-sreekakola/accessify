#!/usr/bin/env node
/**
 * Accessify API Test Script
 * Run: node test-api.js
 * Make sure server is running on port 5000 first.
 */

const BASE = 'http://localhost:5000/api';
let token = '';
let userId = '';

const log = (label, ok, data) => {
  const icon = ok ? '✅' : '❌';
  console.log(`${icon} ${label}`);
  if (!ok) console.log('   →', JSON.stringify(data).slice(0, 200));
};

async function req(method, path, body, auth = false) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth && token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
}

async function runTests() {
  console.log('\n🔬 Accessify API Tests\n' + '─'.repeat(40));

  // Health check
  const health = await req('GET', '/health');
  log('Health check', health.status === 200, health.data);

  // Register
  const email = `test_${Date.now()}@accessify.com`;
  const reg = await req('POST', '/auth/register', {
    name: 'Test User',
    email,
    password: 'test1234',
    disabilityTypes: ['dyslexia', 'adhd']
  });
  log('Register user', reg.status === 201, reg.data);
  token = reg.data.token;
  userId = reg.data.user?._id;

  // Login
  const login = await req('POST', '/auth/login', { email, password: 'test1234' });
  log('Login', login.status === 200, login.data);

  // Get me
  const me = await req('GET', '/auth/me', null, true);
  log('Get current user', me.status === 200, me.data);

  // Update settings
  const settings = await req('PUT', '/profile/settings', {
    settings: {
      fontFamily: 'opendyslexic',
      fontSize: 18,
      lineHeight: 2,
      readingGuide: true,
      darkMode: true
    }
  }, true);
  log('Update accessibility settings', settings.status === 200, settings.data);

  // Get settings
  const getSettings = await req('GET', '/profile/settings', null, true);
  log('Get settings', getSettings.status === 200 && getSettings.data.settings?.fontFamily === 'opendyslexic', getSettings.data);

  // Get presets
  const presets = await req('GET', '/presets', null, true);
  log('Get built-in presets', presets.status === 200 && presets.data.builtIn?.length > 0, presets.data);

  // Save custom preset
  const savePreset = await req('POST', '/presets', {
    name: 'Test Preset',
    description: 'Testing',
    icon: '🧪',
    settings: { fontSize: 20, darkMode: true }
  }, true);
  log('Save custom preset', savePreset.status === 201, savePreset.data);

  // AI history (works without API key)
  const aiHistory = await req('GET', '/ai/history', null, true);
  log('Get AI history', aiHistory.status === 200, aiHistory.data);

  // Stats
  const stats = await req('GET', '/profile/stats', null, true);
  log('Get stats', stats.status === 200, stats.data);

  console.log('\n' + '─'.repeat(40));
  console.log('Tests complete. AI chat requires ANTHROPIC_API_KEY.\n');
}

runTests().catch(err => {
  console.error('Test runner error:', err.message);
  console.log('⚠️  Make sure the server is running: cd server && npm run dev');
});
