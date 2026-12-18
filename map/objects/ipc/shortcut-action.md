---
type: object
cluster: ipc
universe: live
status: verified
entity: ipc/types.ts
description: hotkey binding and the action it triggers
verified: 2026-12-17 @ 038ff62
---

# ShortcutAction

A single global hotkey binding (`ShortcutAction`) sent from the renderer to `main/` describing the key chord and the host action to execute.

## Why this shape

Global key hooks run in `main/` (`uiohook-napi`), while hotkey preferences live in renderer `Config`. Declaring actions as a closed discriminated union lets `main/src/shortcuts/Shortcuts.ts` execute OS-level side effects (copying item text, OCR capture, chat paste, stash search) without knowing widget internals.

## Shape

- `shortcut: string`, optional `keepModKeys?: true` (`ipc/types.ts:14-15`).
- `action`: union of 7 types: `copy-item`, `ocr-text`, `trigger-event`, `stash-search`, `toggle-overlay`, `paste-in-chat`, `test-only` (`ipc/types.ts:16-37`).

Citations: `ipc/types.ts:13-38`

## Connected to

- **owns:** none
- **owned-by:** [HostConfig](host-config.md)
- **joins:** [Shortcuts](../host/shortcuts.md) (`main/src/shortcuts/Shortcuts.ts:8`), [App config](../config-data/app-config.md) (`renderer/src/web/Config.ts:4`)
- **looks-like-but-is-not:** `IpcUserAction` (`ipc/types.ts:171-177`), which is for UI-triggered actions rather than global hotkeys

## If you change this

- **Hits:** `main/src/shortcuts/Shortcuts.ts` (dispatch switch) and `renderer/src/web/Config.ts` (`pushHostConfig`).
- **Does not hit:** `ipc/KeyToCode.ts` unless a new key name format is introduced.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/Config.ts` | writes |
| `main/src/shortcuts/Shortcuts.ts` | reads |

## See

- Source: `ipc/types.ts`
