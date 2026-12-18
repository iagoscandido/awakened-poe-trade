---
type: object
cluster: ipc
universe: live
status: verified
entity: ipc/types.ts
description: slice of config main needs (hotkeys, window title)
verified: 2026-12-17 @ 038ff62
---

# HostConfig

The subset of user settings (`HostConfig`) that the renderer pushes to the main process so it can register hotkeys, watch game files, and track the game window.

## Why this shape

The renderer owns the full `Config` schema and migrations; `main/` only needs OS-level settings (`shortcuts`, `windowTitle`, `clientLog`, `gameConfig`, `restoreClipboard`, `stashScroll`, `overlayKey`, `logKeys`, `language`) and never parses the full renderer config JSON.

## Shape

- `shortcuts: ShortcutAction[]`, `restoreClipboard`, `clientLog`, `gameConfig`, `stashScroll`, `overlayKey`, `logKeys`, `windowTitle`, `language` (`ipc/types.ts:1-11`).
- Sent via `CLIENT->MAIN::update-host-config` (`ipc/types.ts:115-116`).

Citations: `ipc/types.ts:1-11`, `ipc/types.ts:115-116`

## Connected to

- **owns:** [ShortcutAction](shortcut-action.md)
- **owned-by:** [IpcEvent](ipc-event.md)
- **joins:** [App config](../config-data/app-config.md) (`renderer/src/web/Config.ts:4`, `pushHostConfig` at `renderer/src/web/Config.ts:47`), [Shortcuts](../host/shortcuts.md), [GameWindow](../host/game-window.md), [GameLogWatcher](../host/game-log-watcher.md), [GameConfig](../host/game-config.md)
- **looks-like-but-is-not:** [ConfigStore](../host/config-store.md) (which stores the opaque serialized renderer `Config` string on disk)

## If you change this

- **Hits:** `renderer/src/web/Config.ts` (`pushHostConfig`), `main/src/main.ts` and host subsystems reading the new/changed field.
- **Does not hit:** `main/src/host-files/ConfigStore.ts` (persists raw config text without inspecting `HostConfig`).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/Config.ts` | writes |
| `main/src/` | reads |

## See

- Source: `ipc/types.ts`
