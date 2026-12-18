---
type: object
cluster: host
universe: live
status: verified
entity: main/src/vision/HeistGemFinder.ts
description: screen capture and WASM OCR (heist gems)
verified: 2026-12-17 @ 038ff62
---

# Vision / OCR

Screen-region finder and WASM OCR pipeline (`HeistGemFinder`) in `main/src/vision/` that locates Heist reward text on screen and runs OCR in a worker thread.

## Why this shape

Heist gem displays cannot be copied with `Ctrl+C`. Running OpenCV/OCR WASM in a dedicated worker (`link-worker.ts`, `link-main.ts`, `wasm-bindings.ts`) keeps Electron's main thread responsive and emits `MAIN->CLIENT::ocr-text` to the renderer.

## Shape

- `HeistGemFinder` class (`main/src/vision/HeistGemFinder.ts:29`).
- Worker bridge in `main/src/vision/link-main.ts`, `link-worker.ts`, `wasm-bindings.ts`.
- Triggered by `ShortcutAction` `{ type: 'ocr-text', target: 'heist-gems' }` (`ipc/types.ts:20-23`).

Citations: `main/src/vision/HeistGemFinder.ts:29`, `ipc/types.ts:20-23`, `ipc/types.ts:153-159`

## Connected to

- **owns:** `main/src/vision/link-main.ts`, `link-worker.ts`, `wasm-bindings.ts`, `utils.ts`
- **owned-by:** [Shortcuts](shortcuts.md)
- **joins:** [GameWindow](game-window.md), [IpcEvent](../ipc/ipc-event.md) (`MAIN->CLIENT::ocr-text`)
- **looks-like-but-is-not:** [Parser](../parser/parser.md) (OCR produces raw `paragraphs: string[]`, not a `ParsedItem`)

## If you change this

- **Hits:** `main/src/shortcuts/Shortcuts.ts` and `ipc/types.ts` (`IpcOcrText`).
- **Does not hit:** `main/src/shortcuts/HostClipboard.ts` or `renderer/src/parser/Parser.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/shortcuts/Shortcuts.ts` | invokes OCR |
| `renderer/src/web/item-search/WidgetItemSearch.vue` | reads (`MAIN->CLIENT::ocr-text`) |

## See

- Source: `main/src/vision/HeistGemFinder.ts`
