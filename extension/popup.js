// Accessify Popup Script
const API_BASE = 'http://localhost:5000/api';

let currentSettings = {};
let isEnabled = false;
let token = null;

// ── DOM refs ────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const enableToggle = $('enableToggle');
const loginPrompt = $('loginPrompt');
const mainPanel = $('mainPanel');
const tokenInput = $('tokenInput');
const loginBtn = $('loginBtn');
const syncBtn = $('syncBtn');
const logoutBtn = $('logoutBtn');
const userAvatar = $('userAvatar');
const userName = $('userName');
const settingsSummary = $('settingsSummary');
const fontSizeVal = $('fontSizeVal');
const fontDown = $('fontDown');
const fontUp = $('fontUp');

// ── Init ────────────────────────────────────────────────────────────────────
async function init() {
  const stored = await chrome.storage.local.get(['token', 'settings', 'enabled', 'user']);
  token = stored.token || null;
  currentSettings = stored.settings || {};
  isEnabled = stored.enabled !== false; // default true

  enableToggle.checked = isEnabled;

  if (token) {
    showMainPanel(stored.user);
    renderSettings();
    syncQuickToggles();
  } else {
    showLoginPrompt();
  }
}

// ── Auth ────────────────────────────────────────────────────────────────────
loginBtn.addEventListener('click', async () => {
  const t = tokenInput.value.trim();
  if (!t) return;
  loginBtn.textContent = 'Connecting…';
  loginBtn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${t}` }
    });
    if (!res.ok) throw new Error('Invalid token');
    const data = await res.json();
    token = t;
    const user = data.user;
    // Fetch settings
    const sRes = await fetch(`${API_BASE}/profile/settings`, {
      headers: { 'Authorization': `Bearer ${t}` }
    });
    const sData = await sRes.json();
    currentSettings = sData.settings || {};
    await chrome.storage.local.set({ token, settings: currentSettings, enabled: true, user });
    showMainPanel(user);
    renderSettings();
    syncQuickToggles();
    applyToCurrent();
  } catch (e) {
    alert('Could not connect. Make sure the server is running and paste the token from your dashboard.');
  } finally {
    loginBtn.textContent = 'Connect';
    loginBtn.disabled = false;
  }
});

logoutBtn.addEventListener('click', async () => {
  await chrome.storage.local.remove(['token', 'settings', 'user']);
  token = null;
  currentSettings = {};
  showLoginPrompt();
  disableCurrent();
});

// ── Enable toggle ────────────────────────────────────────────────────────────
enableToggle.addEventListener('change', async () => {
  isEnabled = enableToggle.checked;
  await chrome.storage.local.set({ enabled: isEnabled });
  chrome.runtime.sendMessage({ type: 'TOGGLE_ENABLED', enabled: isEnabled });
  if (isEnabled) applyToCurrent();
  else disableCurrent();
});

// ── Sync ─────────────────────────────────────────────────────────────────────
syncBtn.addEventListener('click', async () => {
  if (!token) return;
  syncBtn.textContent = '⟳ Syncing…';
  syncBtn.disabled = true;
  try {
    chrome.runtime.sendMessage({ type: 'SYNC_SETTINGS', token }, (res) => {
      if (res?.settings) {
        currentSettings = res.settings;
        renderSettings();
        syncQuickToggles();
        applyToCurrent();
      }
    });
  } finally {
    setTimeout(() => { syncBtn.textContent = '⟳ Sync'; syncBtn.disabled = false; }, 1200);
  }
});

// ── Quick toggles ─────────────────────────────────────────────────────────────
document.querySelectorAll('.quick-toggle input[data-setting]').forEach(checkbox => {
  checkbox.addEventListener('change', async (e) => {
    const key = e.target.dataset.setting;
    currentSettings[key] = e.target.checked;
    await saveSetting(key, e.target.checked);
    applyToCurrent();
    renderSettings();
  });
});

function syncQuickToggles() {
  document.querySelectorAll('.quick-toggle input[data-setting]').forEach(cb => {
    const key = cb.dataset.setting;
    cb.checked = !!currentSettings[key];
  });
}

// ── Font size ─────────────────────────────────────────────────────────────────
fontDown.addEventListener('click', () => changeFontSize(-1));
fontUp.addEventListener('click', () => changeFontSize(1));

async function changeFontSize(delta) {
  const current = currentSettings.fontSize || 16;
  const next = Math.min(36, Math.max(10, current + delta));
  currentSettings.fontSize = next;
  fontSizeVal.textContent = next + 'px';
  await saveSetting('fontSize', next);
  applyToCurrent();
}

// ── Save setting to server ────────────────────────────────────────────────────
async function saveSetting(key, value) {
  if (!token) return;
  try {
    await fetch(`${API_BASE}/profile/settings`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ settings: { [key]: value } })
    });
    await chrome.storage.local.set({ settings: currentSettings });
  } catch {}
}

// ── Apply to current tab ──────────────────────────────────────────────────────
function applyToCurrent() {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, {
      type: isEnabled ? 'APPLY_SETTINGS' : 'DISABLE',
      settings: currentSettings
    });
  });
}

function disableCurrent() {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs[0]) return;
    chrome.tabs.sendMessage(tabs[0].id, { type: 'DISABLE' });
  });
}

// ── Render ────────────────────────────────────────────────────────────────────
function showMainPanel(user) {
  loginPrompt.classList.add('hidden');
  mainPanel.classList.remove('hidden');
  if (user) {
    userAvatar.textContent = (user.name || 'U')[0].toUpperCase();
    userName.textContent = user.name || 'User';
  }
  fontSizeVal.textContent = (currentSettings.fontSize || 16) + 'px';
}

function showLoginPrompt() {
  mainPanel.classList.add('hidden');
  loginPrompt.classList.remove('hidden');
}

function renderSettings() {
  const SHOW = ['fontFamily', 'fontSize', 'contrast', 'colorBlindMode'];
  const booleans = Object.entries(currentSettings)
    .filter(([, v]) => v === true)
    .map(([k]) => k);

  settingsSummary.innerHTML = '';

  SHOW.forEach(key => {
    const val = currentSettings[key];
    if (!val || val === 'default' || val === 'normal' || val === 'none') return;
    const chip = document.createElement('div');
    chip.className = 'setting-chip';
    chip.innerHTML = `<span class="key">${key}</span><span class="val">${val}</span>`;
    settingsSummary.appendChild(chip);
  });

  booleans.slice(0, 4).forEach(key => {
    const chip = document.createElement('div');
    chip.className = 'setting-chip';
    chip.innerHTML = `<span class="key">${key}</span><span class="val">on</span>`;
    settingsSummary.appendChild(chip);
  });

  if (settingsSummary.children.length === 0) {
    settingsSummary.innerHTML = '<div style="color:#5a5a8a;font-size:11px;grid-column:1/-1">No active customizations</div>';
  }

  fontSizeVal.textContent = (currentSettings.fontSize || 16) + 'px';
}

// ── Bootstrap ────────────────────────────────────────────────────────────────
init();
