---
type: object
cluster: host
universe: live
status: verified
entity: main/src/windowing/GameWindow.ts
description: tracks the PoE game window bounds and focus
verified: 2026-12-17 @ 038ff62
---

# GameWindow

EventEmitter (`GameWindow`) in `main/` that tracks the Path of Exile OS window's active state, bounds, and screenshot capture capability.

## Why this shape

`OverlayWindow` needs to align with the game window and hide when PoE loses focus, while `Shortcuts` and `Vision / OCR` need to know whether the game is active and where its viewport is.

## Shape

- `GameWindow` interface and `EventEmitter` subclass (`main/src/windowing/GameWindow.ts:5-8`), created in `main/src/main.ts:34`.

Citations: `main/src/windowing/GameWindow.ts:5-8`, `main/src/main.ts:34`

## Connected to

- **owns:** none
- **owned-by:** `main/src/main.ts`
- **joins:** [OverlayWindow (main)](overlay-window.md), [Shortcuts](shortcuts.md), [Vision / OCR](vision-ocr.md)
- **looks-like-but-is-not:** [OverlayWindow (main)](overlay-window.md) (`GameWindow` tracks PoE itself; `OverlayWindow` is the Electron overlay)

## If you change this

- **Hits:** `main/src/windowing/OverlayWindow.ts`, `main/src/shortcuts/Shortcuts.ts`, `main/src/vision/HeistGemFinder.ts`.
- **Does not hit:** `renderer/src/`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/windowing/OverlayWindow.ts` | reads (bounds / focus events) |
| `main/src/shortcuts/Shortcuts.ts` | reads (active state) |

## See

- Source: `main/src/windowing/GameWindow.ts`
