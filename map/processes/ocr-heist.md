---
type: process
status: verified
description: screen capture and WASM OCR for Heist gems
verified: 2026-12-19 @ d228e00
consumes:
  - ../objects/ipc/shortcut-action.md
  - ../objects/host/game-window.md
  - ../objects/host/vision-ocr.md
produces:
  - ../objects/overlay-widgets/item-search.md
---

# ocr-heist

Captures the Path of Exile viewport on an `ocr-text` hotkey, runs WASM OCR in a worker thread, and sends recognized text paragraphs to `WidgetItemSearch.vue`.

## Input -> Movement -> Output

A player presses the Heist OCR hotkey while viewing a Heist reward display. `Shortcuts` captures the game screen via `GameWindow`, invokes `HeistGemFinder` and its WASM worker, and emits `MAIN->CLIENT::ocr-text`. `WidgetItemSearch.vue` matches the recognized strings against `Game data` and displays poe.ninja prices.

## Why this shape

Heist reward pedestals cannot be copied with `Ctrl+C`, and running OCR in a dedicated worker thread (`link-worker.ts`) keeps Electron's main thread responsive.

## Steps

1. `Shortcuts` catches `{ type: 'ocr-text', target: 'heist-gems' }` (`ipc/types.ts:20-23`).
2. `HeistGemFinder` (`main/src/vision/HeistGemFinder.ts:29`) captures and crops the game viewport and dispatches OCR to the WASM worker (`main/src/vision/link-main.ts`, `link-worker.ts`).
3. `Server` emits `MAIN->CLIENT::ocr-text` with `paragraphs: string[]` and timing metrics (`ipc/types.ts:153-159`).
4. `WidgetItemSearch.vue` (`renderer/src/web/item-search/WidgetItemSearch.vue:1`) delegates fuzzy matching to `fuzzyFindHeistGem` (`renderer/src/web/item-search/search-logic.ts`) against `Game data` and renders prices from `usePoeninja`.

## If you change this

- **Hits:** `main/src/vision/`, `main/src/shortcuts/Shortcuts.ts`, `ipc/types.ts` (`IpcOcrText`), `renderer/src/web/item-search/` (`WidgetItemSearch.vue`, `search-logic.ts`).
- **Does not hit:** `renderer/src/parser/Parser.ts` or `main/src/shortcuts/HostClipboard.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/vision/HeistGemFinder.ts` | captures and runs WASM OCR |
| `renderer/src/web/item-search/WidgetItemSearch.vue` | displays matched items and prices |

## See

- Objects: [Vision / OCR](../objects/host/vision-ocr.md), [GameWindow](../objects/host/game-window.md), [Item search](../objects/overlay-widgets/item-search.md)
- Source: `main/src/vision/HeistGemFinder.ts`
