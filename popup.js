// popup.js — Manages the extension popup UI

const toggle       = document.getElementById('toggle');
const toggleLabel  = document.getElementById('toggle-label');
const pulse        = document.getElementById('pulse');
const statusText   = document.getElementById('status-text');
const statSkipped  = document.getElementById('stat-skipped');
const statMuted    = document.getElementById('stat-muted');
const resetBtn     = document.getElementById('reset-btn');

function setUI(enabled, stats) {
  toggle.checked = enabled;
  toggleLabel.textContent = enabled ? 'ON' : 'OFF';
  toggleLabel.className = 'toggle-label' + (enabled ? ' on' : '');
  pulse.className = 'pulse' + (enabled ? '' : ' off');
  statusText.className = 'status-text' + (enabled ? '' : ' off');
  statusText.innerHTML = enabled
    ? 'Active — <span>watching for ads</span>'
    : 'Paused — <span style="color:var(--muted)">not running</span>';

  statSkipped.textContent = stats?.skipped ?? 0;
  statMuted.textContent   = stats?.muted   ?? 0;
}

function animateStat(el) {
  el.classList.remove('highlight');
  void el.offsetWidth; // reflow
  el.classList.add('highlight');
  setTimeout(() => el.classList.remove('highlight'), 500);
}

// Get status from the active YouTube tab's content script
function fetchStatus() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab || !tab.url?.includes('youtube.com')) {
      setUI(true, { skipped: 0, muted: 0 });
      return;
    }
    chrome.tabs.sendMessage(tab.id, { type: 'GET_STATUS' }, (resp) => {
      if (chrome.runtime.lastError || !resp) {
        // Fallback to storage
        chrome.storage.local.get(['enabled', 'stats'], (data) => {
          setUI(data.enabled !== false, data.stats ?? { skipped: 0, muted: 0 });
        });
        return;
      }
      setUI(resp.enabled, resp.stats);
    });
  });
}

// Toggle enabled state
toggle.addEventListener('change', () => {
  const enabled = toggle.checked;
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab?.url?.includes('youtube.com')) {
      chrome.tabs.sendMessage(tab.id, { type: 'SET_ENABLED', value: enabled });
    }
    chrome.storage.local.set({ enabled });
    setUI(enabled, null);
    fetchStatus();
  });
});

// Reset stats
resetBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab?.url?.includes('youtube.com')) {
      chrome.tabs.sendMessage(tab.id, { type: 'RESET_STATS' });
    }
    chrome.storage.local.set({ stats: { skipped: 0, muted: 0 } });
    statSkipped.textContent = '0';
    statMuted.textContent   = '0';
  });
});

// Listen for stat updates pushed from content script
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'STATS_UPDATE') {
    const prev = parseInt(statSkipped.textContent, 10);
    statSkipped.textContent = msg.stats.skipped;
    statMuted.textContent   = msg.stats.muted;
    if (msg.stats.skipped > prev) animateStat(statSkipped);
  }
});

fetchStatus();
