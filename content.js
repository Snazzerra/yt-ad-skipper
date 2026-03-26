// YT Ad Skipper - Content Script
// Runs on every YouTube page and automatically handles ads

(function () {
  'use strict';

  let stats = { skipped: 0, muted: 0 };
  let observer = null;
  let intervalId = null;
  let enabled = true;

  // Load saved state
  chrome.storage.local.get(['enabled', 'stats'], (data) => {
    if (data.enabled !== undefined) enabled = data.enabled;
    if (data.stats) stats = data.stats;
  });

  // Listen for toggle messages from popup
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'GET_STATUS') {
      sendResponse({ enabled, stats });
    } else if (msg.type === 'SET_ENABLED') {
      enabled = msg.value;
      chrome.storage.local.set({ enabled });
      sendResponse({ ok: true });
    } else if (msg.type === 'RESET_STATS') {
      stats = { skipped: 0, muted: 0 };
      chrome.storage.local.set({ stats });
      sendResponse({ ok: true });
    }
  });

  function saveStats() {
    chrome.storage.local.set({ stats });
  }

  // ─── Ad detection & skipping ────────────────────────────────────────────────

  function trySkipAd() {
    if (!enabled) return;

    // 1. Click "Skip Ad" / "Skip Ads" button
    const skipSelectors = [
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button',
      '.ytp-ad-skip-button-modern',
      '[class*="skip-ad"]',
      '[class*="skip_ad"]',
    ];
    for (const sel of skipSelectors) {
      const btn = document.querySelector(sel);
      if (btn) {
        btn.click();
        stats.skipped++;
        saveStats();
        notifyPopup();
        return;
      }
    }

    // 2. Fast-forward video ads (seek to end)
    const video = document.querySelector('video');
    const adShowing = document.querySelector('.ad-showing');
    if (video && adShowing) {
      if (video.duration && isFinite(video.duration)) {
        video.currentTime = video.duration;
        stats.skipped++;
        saveStats();
        notifyPopup();
      }
    }

    // 3. Close overlay / banner ads
    const overlayCloseSelectors = [
      '.ytp-ad-overlay-close-button',
      '.ytp-ad-text-overlay .ytp-ad-overlay-close-container button',
      '[class*="overlay-close"]',
    ];
    for (const sel of overlayCloseSelectors) {
      const btn = document.querySelector(sel);
      if (btn) {
        btn.click();
        stats.skipped++;
        saveStats();
        notifyPopup();
      }
    }

    // 4. Mute & speed up unskippable ads
    const inAd = document.querySelector('.ytp-ad-player-overlay') ||
                  document.querySelector('.ad-showing');
    if (video && inAd) {
      if (!video.muted) {
        video.muted = true;
        stats.muted++;
        saveStats();
        notifyPopup();
      }
      // Max playback speed to get through the ad faster
      if (video.playbackRate < 16) {
        video.playbackRate = 16;
      }
    } else if (video) {
      // Restore normal state after ad
      if (video.muted && video.__adSkipperMuted) {
        video.muted = false;
        video.__adSkipperMuted = false;
      }
      if (video.playbackRate !== 1) {
        video.playbackRate = 1;
      }
    }

    // Mark muted by us so we only unmute what WE muted
    if (video && inAd && video.muted) {
      video.__adSkipperMuted = true;
    }
  }

  function notifyPopup() {
    // Attempt to ping popup (silently fails if popup is closed)
    chrome.runtime.sendMessage({ type: 'STATS_UPDATE', stats }).catch(() => {});
  }

  // ─── MutationObserver: react immediately when ad elements appear ────────────

  function startObserver() {
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => {
      trySkipAd();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    });
  }

  // ─── Polling fallback (catches cases observer may miss) ─────────────────────

  function startPolling() {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(trySkipAd, 300);
  }

  // ─── Init ────────────────────────────────────────────────────────────────────

  function init() {
    startObserver();
    startPolling();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on YouTube SPA navigation
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(init, 1000);
    }
  }).observe(document, { subtree: true, childList: true });

})();
