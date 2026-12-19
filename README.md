# ⚡ GitHub Repo Quick Peek

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![Chrome](https://img.shields.io/badge/Chrome-extension-4285F4)

**Hover any GitHub repo link. Peek it. Don't open it.**

Quick Peek shows a tooltip with the essentials of any repository you hover on
github.com — so you can triage trending lists, awesome-lists, search results and
READMEs full of links without opening twenty tabs.

```
┌─────────────────────────────────┐
│ chambtai-sys/Pika-Linux         │
│ A tiny Linux distro from scratch│
│ ★ 12   ⑂ 0   ● Shell   pushed 2h ago │
│ [MIT] [CI passing]              │
└─────────────────────────────────┘
```

## Features

- **Hover tooltip** on any `owner/repo` link (including `/actions`, `/releases`, … sublinks)
- **Stars, forks, language, last push**, description, license, archived/fork badges
- **CI status** — latest workflow run on the default branch (passing / failing / running)
- **Debounced hover** (configurable delay) + **5-minute cache**, so it's gentle on the API
- **Optional GitHub token** in options to raise the API rate limit (60 → 5,000 req/h)
- Dark GitHub-native styling, `Esc`/scroll to dismiss, respects GitHub SPA navigation
- **No tracking.** Only talks to `api.github.com`. See [PRIVACY.md](PRIVACY.md)

## Screenshots

![Hover tooltip](docs/screenshots/tooltip.png)
*Hover tooltip — peek a repository without opening it.*

![Popup](docs/screenshots/popup.png)
*Popup — quick toggles from the toolbar icon.*

![Options](docs/screenshots/options.png)
*Options — settings and the optional GitHub token.*


## Install (unpacked, 30 seconds)

1. Download `github-repo-quick-peek.zip` from the
   [latest release](https://github.com/chambtai-sys/GitHub-Repo-Quick-Peek/releases)
   and unzip it (or clone this repo).
2. Open `chrome://extensions` in Chrome (or any Chromium browser: Edge, Brave, Arc…).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select the unzipped folder.
5. Go to [github.com/trending](https://github.com/trending) and hover a repo. ⚡

## Settings

Click the ⚡ toolbar icon for quick toggles (enabled, CI status, hover delay),
or open **Options** to add an optional GitHub token. A fine-grained token with
no permissions (public read-only) is enough — it's stored only in your
browser's extension storage and sent only to `api.github.com`.

## Permissions (honest list)

| Permission | Why |
|---|---|
| `storage` | Save your settings/token locally |
| `https://api.github.com/*` | Fetch public repo + CI data |
| Content script on `https://github.com/*` | Detect repo-link hovers, show the tooltip |

Nothing else. No history, no tabs, no other sites.

## Development

```bash
node --test tests/lib.test.js        # unit tests (URL parsing, cache, formatting)
node --check src/lib.js   # syntax check (repeat per file)
```

Plain Manifest V3, zero dependencies, no build step. `src/lib.js` holds the
pure logic (shared by content script, service worker and tests);
`src/content.js` is the tooltip; `src/background.js` does API + caching.

## Roadmap

- [ ] Chrome Web Store listing
- [ ] Language color dots (real GitHub colors)
- [ ] Hover on user/org links too
- [ ] Keyboard shortcut to peek the focused link

## License

[MIT](LICENSE) © Perseu. Built by Perseu + Pika + Flash ⚡
