---
type: object
cluster: host
universe: live
status: verified
entity: main/src/AppUpdater.ts
description: electron-updater wrapper
verified: 2026-12-17 @ 038ff62
---

# AppUpdater

Wrapper (`AppUpdater`) around `electron-updater` in `main/` that tracks update state (`UpdateInfo`), checks on startup, and responds to renderer `CLIENT->MAIN::user-action` commands.

## Why this shape

Update availability and download progress happen in `main/`, while the UI banner and restart button live in the renderer. Exposing state as `UpdateInfo` in `HostState` and `MAIN->CLIENT::updater-state` keeps the UI stateless.

## Shape

- `AppUpdater` class (`main/src/AppUpdater.ts:5`), created in `main/src/main.ts:35` and checked at startup (`main/src/main.ts:48`).
- Uses `UpdateInfo` from `ipc/types.ts:40-53`.

Citations: `main/src/AppUpdater.ts:3-5`, `main/src/main.ts:35`, `main/src/main.ts:48`

## Connected to

- **owns:** none
- **owned-by:** `main/src/main.ts`
- **joins:** [HostState](../ipc/host-state.md), [Server](server.md) (`eventPipe`), [IpcEvent](../ipc/ipc-event.md) (`MAIN->CLIENT::updater-state`, `CLIENT->MAIN::user-action`)
- **looks-like-but-is-not:** `main/electron-builder.yml` (packaging config, not runtime update logic)

## If you change this

- **Hits:** `ipc/types.ts` (`UpdateInfo`), `main/src/server.ts`, `renderer/src/web/settings/about.vue`.
- **Does not hit:** `renderer/src/web/price-check/`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/main.ts` | creates / triggers `checkAtStartup` |
| `main/src/server.ts` | reads state for `HostState` |

## See

- Source: `main/src/AppUpdater.ts`
