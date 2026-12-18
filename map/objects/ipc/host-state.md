---
type: object
cluster: ipc
universe: live
status: verified
entity: ipc/types.ts
description: state main reports to the renderer on connect
verified: 2026-12-17 @ 038ff62
---

# HostState

The bootstrap payload (`HostState`) that `main/` serves to the renderer on startup, containing the saved config string, app version, and `UpdateInfo`.

## Why this shape

The renderer needs saved config contents and updater state before mounting widgets, without waiting for multiple WebSocket round-trips.

## Shape

- `contents: string | null`: raw serialized config from disk (`ipc/types.ts:56`).
- `version: string`: packaged app version (`ipc/types.ts:57`).
- `updater: UpdateInfo`: discriminated union of updater states (`initial`, `checking-for-update`, `update-available`, `update-downloaded`, `update-not-available`, `error`) (`ipc/types.ts:40-53`, `ipc/types.ts:58`).

Citations: `ipc/types.ts:40-59`

## Connected to

- **owns:** `UpdateInfo` (`ipc/types.ts:40-53`)
- **owned-by:** none
- **joins:** [Server](../host/server.md) (`main/src/server.ts:8`), [AppUpdater](../host/app-updater.md) (`main/src/AppUpdater.ts:3`), `renderer/src/web/background/IPC.ts:1`
- **looks-like-but-is-not:** [HostConfig](host-config.md) (`HostConfig` flows renderer -> main; `HostState` flows main -> renderer)

## If you change this

- **Hits:** `main/src/server.ts`, `main/src/AppUpdater.ts`, `renderer/src/web/background/IPC.ts`.
- **Does not hit:** [Shortcuts](../host/shortcuts.md) or [ParsedItem](../parser/parsed-item.md).

## Surfaces

| Surface | Role |
|---|---|
| `main/src/server.ts` | writes |
| `renderer/src/web/background/IPC.ts` | reads |

## See

- Source: `ipc/types.ts`
