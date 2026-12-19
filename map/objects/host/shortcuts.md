---
type: object
cluster: host
universe: live
status: verified
entity: main/src/shortcuts/Shortcuts.ts
description: global hotkeys registered by main and dispatched as actions
verified: 2026-12-17 @ 038ff62
---

# Shortcuts

Global hotkey manager (`Shortcuts`) in `main/` that listens to `uiohook-napi` events and executes `ShortcutAction` items received from `HostConfig`.

## Why this shape

Electron's renderer cannot capture global keystrokes while the game window has focus. `Shortcuts` owns OS-level key listening, clipboard copying, OCR capture, chat paste, and stash-scroll wheel interception, then forwards results to the renderer over `eventPipe`.

## Shape

- `Shortcuts` class (`main/src/shortcuts/Shortcuts.ts`), instantiated via `Shortcuts.create(...)` in `main/src/main.ts:42`.
- Reconfigured on `CLIENT->MAIN::update-host-config` via `shortcuts.updateActions(...)` (`main/src/main.ts:45`).
- Extracted helpers under `main/src/shortcuts/`:
  - `keymap.ts` (`UiohookToName`, `UiohookKeyT`, `eventToString`, `shortcutToElectron`)
  - `copy-sequence.ts` (`pressKeysToCopyItemText`)
  - `stash-wheel.ts` (`isStashArea`)

Citations: `main/src/shortcuts/Shortcuts.ts`, `main/src/shortcuts/keymap.ts`, `main/src/shortcuts/copy-sequence.ts`, `main/src/shortcuts/stash-wheel.ts`, `main/src/main.ts:42-45`

## Connected to

- **owns:** [HostClipboard](host-clipboard.md)
- **owned-by:** `main/src/main.ts`
- **joins:** [ShortcutAction](../ipc/shortcut-action.md), [OverlayWindow (main)](overlay-window.md), [GameWindow](game-window.md), [GameConfig](game-config.md), [Vision / OCR](vision-ocr.md), [Server](server.md) (`eventPipe`)
- **looks-like-but-is-not:** `renderer/src/web/settings/hotkeys.vue` (UI editor that writes `Config`, not the OS listener)

## If you change this

- **Hits:** `ipc/types.ts` (`ShortcutAction`), `main/src/main.ts`, `main/src/shortcuts/HostClipboard.ts`, `main/src/vision/HeistGemFinder.ts`.
- **Does not hit:** `renderer/src/parser/` (parser only sees the resulting clipboard string).

## Surfaces

| Surface | Role |
|---|---|
| `main/src/main.ts` | writes (`updateActions`) |
| `uiohook-napi` | reads (global keyboard/mouse events) |

## See

- Source: `main/src/shortcuts/Shortcuts.ts`
