// Background service worker for Accessify extension
const API_BASE = 'http://localhost:5000/api';

// Fetch settings from server
async function fetchSettings(token, domain) {
  try {
    const url = domain
      ? `${API_BASE}/profile/settings/${encodeURIComponent(domain)}`
      : `${API_BASE}/profile/settings`;
    const res = await fetch(url, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Unauthorized');
    const data = await res.json();
    return data.settings;
  } catch (err) {
    console.error('Accessify: failed to fetch settings', err);
    return null;
  }
}

// Apply settings to tab
async function applyToTab(tabId, settings) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      func: (settings) => {
        window.__accessifySettings = settings;
        window.dispatchEvent(new CustomEvent('accessify:update', { detail: settings }));
      },
      args: [settings]
    });
  } catch (err) {
    console.error('Accessify: failed to inject script', err);
  }
}

// Handle tab updates
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url?.startsWith('http')) return;

  const { token, settings, enabled } = await chrome.storage.local.get(['token', 'settings', 'enabled']);
  if (!enabled || !token) return;

  const domain = new URL(tab.url).hostname;
  let activeSettings = settings;

  // Try to fetch from server if online
  try {
    const serverSettings = await fetchSettings(token, domain);
    if (serverSettings) activeSettings = serverSettings;
  } catch {}

  if (activeSettings) await applyToTab(tabId, activeSettings);
});

// Handle messages from popup/content
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_SETTINGS') {
    chrome.storage.local.get(['token', 'settings', 'enabled', 'user']).then(sendResponse);
    return true;
  }

  if (msg.type === 'SYNC_SETTINGS') {
    const { token } = msg;
    fetchSettings(token, null).then(settings => {
      if (settings) {
        chrome.storage.local.set({ settings, token });
        // Apply to all tabs
        chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] }).then(tabs => {
          tabs.forEach(t => applyToTab(t.id, settings));
        });
      }
      sendResponse({ ok: true, settings });
    });
    return true;
  }

  if (msg.type === 'TOGGLE_ENABLED') {
    chrome.storage.local.set({ enabled: msg.enabled });
    if (!msg.enabled) {
      // Remove all styles from current tab
      chrome.tabs.query({ active: true, currentWindow: true }).then(tabs => {
        if (tabs[0]) {
          chrome.scripting.executeScript({
            target: { tabId: tabs[0].id },
            func: () => {
              const el = document.getElementById('accessify-styles');
              if (el) el.remove();
              document.documentElement.style.cssText = '';
            }
          });
        }
      });
    }
    sendResponse({ ok: true });
  }
});
