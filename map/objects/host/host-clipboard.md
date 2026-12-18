---
type: object
cluster: host
universe: live
status: verified
entity: main/src/shortcuts/HostClipboard.ts
description: reads copied item text from the OS clipboard
verified: 2026-12-17 @ 038ff62
---

# HostClipboard

Clipboard helper (`HostClipboard`) in `main/` that polls for copied PoE item text after a hotkey press and optionally restores the user's previous clipboard contents.

## Why this shape

Sending `Ctrl+C` / `Ctrl+Alt+C` to the game is asynchronous; `HostClipboard` abstracts polling delays, platform quirks, and clipboard restoration so `Shortcuts` gets a clean item string.

## Shape

- `HostClipboard` class (`main/src/shortcuts/HostClipboard.ts:13`).
- Controlled by `HostConfig.restoreClipboard` (`ipc/types.ts:3`).

Citations: `main/src/shortcuts/HostClipboard.ts:13`, `ipc/types.ts:3`

## Connected to

- **owns:** none
- **owned-by:** [Shortcuts](shortcuts.md)
- **joins:** [HostConfig](../ipc/host-config.md) (`restoreClipboard`)
- **looks-like-but-is-not:** [Parser](../parser/parser.md) (`HostClipboard` reads raw text; `Parser` parses it in the renderer)

## If you change this

- **Hits:** `main/src/shortcuts/Shortcuts.ts`.
- **Does not hit:** `renderer/src/parser/Parser.ts` or `ipc/types.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/shortcuts/Shortcuts.ts` | reads / writes |

## See

- Source: `main/src/shortcuts/HostClipboard.ts`
