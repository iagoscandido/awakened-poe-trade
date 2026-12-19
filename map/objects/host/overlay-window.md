---
type: object
cluster: host
universe: live
status: verified
entity: main/src/windowing/OverlayWindow.ts
description: transparent Electron window over the game
verified: 2026-12-17 @ 038ff62
---

# OverlayWindow (main)

The transparent, click-through-capable Electron `BrowserWindow` (`OverlayWindow` in `main/src/windowing/OverlayWindow.ts`) attached on top of the Path of Exile game window.

## Why this shape

Rendering widgets over a running game requires OS-specific window attachment, focus handoff, and bounds tracking synced with `GameWindow`.

## Shape

- `OverlayWindow` class (`main/src/windowing/OverlayWindow.ts`), constructed in `main/src/main.ts:40`.
- Updated via `overlay.updateOpts(cfg.overlayKey, cfg.windowTitle, cfg.game)` (`main/src/main.ts:44`) and loaded via `overlay.loadAppPage(port)` (`main/src/main.ts:55`).
- Input accelerator normalization extracted to `main/src/windowing/input-accelerator.ts` (`normalizeElectronInputToShortcut`).

Citations: `main/src/windowing/OverlayWindow.ts`, `main/src/windowing/input-accelerator.ts`, `main/src/main.ts:40-55`

## Connected to

- **owns:** Electron `BrowserWindow` for the overlay
- **owned-by:** `main/src/main.ts`
- **joins:** [GameWindow](game-window.md), [Shortcuts](shortcuts.md), [Server](server.md) (`eventPipe`), `main/src/windowing/OverlayVisibility.ts`
- **looks-like-but-is-not:** [OverlayWindow (renderer)](../overlay-widgets/overlay-root.md) (`renderer/src/web/overlay/OverlayWindow.vue`, the Vue root mounted inside this window)

## If you change this

- **Hits:** `main/src/main.ts`, `main/src/windowing/OverlayVisibility.ts`, `main/src/shortcuts/Shortcuts.ts`, overlay IPC events in `ipc/types.ts`.
- **Does not hit:** `renderer/src/web/price-check/` or `renderer/src/parser/`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/main.ts` | creates / configures |
| `main/src/shortcuts/Shortcuts.ts` | toggles focus / visibility |

## See

- Source: `main/src/windowing/OverlayWindow.ts`
