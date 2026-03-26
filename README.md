# ⏭ YT Ad Skipper

A lightweight Chrome extension that **automatically skips YouTube ads** — no clicks, no waiting, no interruptions.

![Chrome](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## What It Does

The extension runs silently in the background on every YouTube tab and handles ads automatically:

| Ad Type | Action |
|---|---|
| Skippable ads (with "Skip Ad" button) | Clicks the skip button the moment it appears |
| Unskippable video ads | Seeks the video to the end instantly |
| Overlay / banner ads | Closes them automatically |
| Non-skippable ads | Mutes audio + sets playback to 16× speed |

It uses a **MutationObserver** (reacts instantly when ad elements appear) combined with a **300ms polling fallback**, so no ad slips through.

---

## Installation (Developer Mode)

> The extension is **not on the Chrome Web Store** — install it manually in under a minute.

1. [Download the latest ZIP](../../releases) or clone this repo:
   ```bash
   git clone https://github.com/Snazzerra/yt-ad-skipper.git
   ```

2. Open Chrome and go to:
   ```
   chrome://extensions/
   ```

3. Enable **Developer mode** (toggle in the top-right corner)

4. Click **Load unpacked** and select the `yt-ad-skipper` folder

5. Done — the extension icon appears in your toolbar. Open YouTube and enjoy ad-free watching.

---

## Files

```
yt-ad-skipper/
├── manifest.json      # Extension config (Manifest V3)
├── content.js         # Core ad-skipping logic (runs on YouTube tabs)
├── popup.html         # Popup UI
├── popup.js           # Popup interactions & stats
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## How It Works

```
YouTube page loads
       │
       ▼
MutationObserver starts watching DOM changes
+ 300ms polling interval starts
       │
       ▼
Ad detected? ──► Skip button found? ──► Click it ✓
       │                │ no
       │                ▼
       │         .ad-showing class? ──► Seek to end of video ✓
       │                │ no
       │                ▼
       │         Overlay ad? ──────► Click close button ✓
       │                │ no
       │                ▼
       │         Non-skippable? ───► Mute + 16× speed ✓
       │
       ▼
YouTube SPA navigation detected ──► Re-initialize
```

---

## Permissions

The extension requests only what it needs:

| Permission | Why |
|---|---|
| `activeTab` | To interact with the currently open YouTube tab |
| `storage` | To persist the on/off toggle state and stats across sessions |
| `*://*.youtube.com/*` | To inject the content script on YouTube pages only |

No data is collected. No network requests are made. Everything runs locally.

---

## ⚠️ Disclaimer

This extension is intended for **personal use only**.

- It is **not listed on the Chrome Web Store** because Google's Developer Program Policies prohibit tools that interfere with YouTube's ad system.
- Using it does not violate any law, but it does go against YouTube's Terms of Service.
- Use it at your own discretion.

---

## Contributing

Pull requests are welcome. For major changes, open an issue first.

```bash
git clone https://github.com/your-username/yt-ad-skipper.git
cd yt-ad-skipper
# Make your changes, then load the folder in chrome://extensions/
```

---

## License

[MIT](LICENSE)
