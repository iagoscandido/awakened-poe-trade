# Awakened PoE Trade

Electron overlay for Path of Exile: a hotkey copies the hovered item, the app parses it and prices it against the official trade API and poe.ninja. What leaves the repo is a packaged desktop app (Windows, Linux, macOS) and a user docs site.

## Where things live

| Folder | What it holds |
|---|---|
| `main/` | Electron main process ("host"): hotkeys, clipboard, overlay windows, OCR, config on disk, HTTP/WS server |
| `renderer/` | Vue UI loaded by the overlay: item parser, widgets, price check, settings |
| `ipc/` | the typed contract between main and renderer (`types.ts`) |
| `renderer/public/data/` | game data and UI strings per language (generated upstream; `en/app_i18n.json` is the Crowdin source) |
| `docs/` | Astro user-facing site, not developer docs |
| `map/` | System map for agents: what each part is and what a change hits |

## Route by task

| If | Go to |
|---|---|
| need to understand a type, module or widget | [map/AGENTS.md](map/AGENTS.md) |
| about to change something and want the blast radius | [map/AGENTS.md](map/AGENTS.md), then its effects index |
| run, build or package the app | [DEVELOPING.md](DEVELOPING.md) |
| branches, PRs, package and release workflow | [WORKFLOW_GUIDE.md](WORKFLOW_GUIDE.md) |
| CI behaviour | `.github/workflows/main.yml` |

## Commands

- Renderer: `cd renderer && npm ci && npm run dev` (lint: `npm run lint`, test: `npm test`, build: `npm run build`)
- Main: `cd main && npm ci && npm run dev` (build: `npm run build`, package: `npm run package`)
- Map tools (from repo root): `python -I map/_tools/links.py map`, `python -I map/_tools/index.py map/objects/<cluster>`

## The one rule

The source tree is the truth; `map/` cites it. If a card and the code disagree, the code wins: fix the card.
