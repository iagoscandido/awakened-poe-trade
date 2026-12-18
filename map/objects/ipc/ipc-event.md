---
type: object
cluster: ipc
universe: live
status: verified
entity: ipc/types.ts
description: union of all messages between main and renderer
verified: 2026-12-17 @ 038ff62
---

# IpcEvent

The discriminated union (`IpcEvent`) of every message sent over WebSocket between the Electron main process (`Host`) and the Vue renderer.

## Why this shape

Both `main/` and `renderer/` compile as separate TypeScript projects; sharing one union in `ipc/types.ts` gives end-to-end typed message dispatch without runtime schema duplication. Overlay-only events (`MAIN->OVERLAY::*`, `OVERLAY->MAIN::*`) are separated from general client events (`MAIN->CLIENT::*`, `CLIENT->MAIN::*`) so browser-hosted clients can share the same transport.

## Shape

- `IpcEvent`: union of 17 `Event<TName, TPayload>` members, split into 6 overlay-only events and 11 general client events (`ipc/types.ts:61-80`).
- `IpcEventPayload<Name>`: extracts the payload type for a given event name (`ipc/types.ts:82-83`).
- `Event<TName, TPayload>`: `{ name, payload }` envelope (`ipc/types.ts:179-182`).

Citations: `ipc/types.ts:61-182`

## Connected to

- **owns:** [HostConfig](host-config.md) (payload of `CLIENT->MAIN::update-host-config`), [ShortcutAction](shortcut-action.md) (nested in `HostConfig`)
- **owned-by:** none (shared contract at repo root)
- **joins:** [Server](../host/server.md) (`main/src/server.ts:8`), `renderer/src/web/background/IPC.ts:1`
- **looks-like-but-is-not:** Electron's built-in `ipcMain`/`ipcRenderer` (this app uses a local HTTP/WebSocket server instead)

## If you change this

- **Hits:** `main/src/server.ts`, `renderer/src/web/background/IPC.ts`, and any handler/emitter for the changed event name.
- **Does not hit:** `renderer/src/parser/` (parser receives plain clipboard strings, not IPC envelopes).

## Surfaces

| Surface | Role |
|---|---|
| `main/src/server.ts` | reads / writes |
| `renderer/src/web/background/IPC.ts` | reads / writes |

## See

- Source: `ipc/types.ts`
