---
type: process
status: verified
description: renderer saves Config to disk and pushes HostConfig to main
verified: 2026-12-19 @ d228e00
consumes:
  - ../objects/config-data/app-config.md
  - ../objects/ipc/host-config.md
produces:
  - ../objects/host/config-store.md
  - ../objects/ipc/host-state.md
---

# config-sync

Synchronizes user settings from the Vue renderer to disk (`ConfigStore`) and updates `main/` subsystems with the `HostConfig` slice.

## Input -> Movement -> Output

A user edits settings in `SettingsWindow.vue` or drags/resizes a widget. The renderer serializes `Config` via `saveConfig` (`CLIENT->MAIN::save-config`) and projects the host subset via `pushHostConfig` (`CLIENT->MAIN::update-host-config`). `main/` persists the raw JSON string in `ConfigStore`, broadcasts `MAIN->CLIENT::config-changed` to other clients, and reconfigures hotkeys, window title, log watcher, and game config.

## Why this shape

Keeping schema migrations in `renderer/src/web/Config.ts` while `ConfigStore` treats disk contents as an opaque string avoids duplicating config parsing across two TypeScript projects.

## Steps

1. On startup, `initConfig` (`renderer/src/web/Config.ts:79`) reads `HostState.contents` (`ipc/types.ts:55-59`), runs `upgradeConfig` (`renderer/src/web/config/migrations.ts`), and falls back to `defaultConfig` (`renderer/src/web/config/defaults.ts`).
2. When settings change, `saveConfig` (`renderer/src/web/Config.ts:32`) emits `CLIENT->MAIN::save-config` (`ipc/types.ts:123-127`).
3. `Server` writes the string via `ConfigStore` (`main/src/host-files/ConfigStore.ts:24`) and emits `MAIN->CLIENT::config-changed` (`ipc/types.ts:129-132`).
4. `pushHostConfig` (`renderer/src/web/Config.ts:50`) projects `getConfigForHost` (`renderer/src/web/config/host-projection.ts`) and emits `CLIENT->MAIN::update-host-config` (`ipc/types.ts:115-116`).
5. `main/src/main.ts:43-50` updates `OverlayWindow`, `Shortcuts`, `GameLogWatcher`, `GameConfig`, `AppUpdater`, and `AppTray`.

## If you change this

- **Hits:** `renderer/src/web/Config.ts`, `renderer/src/web/config/`, `ipc/types.ts` (`HostConfig`, `IpcSaveConfig`), `main/src/main.ts:43-50`.
- **Does not hit:** `renderer/src/parser/` or `renderer/src/web/price-check/trade/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/Config.ts` | owns schema, save, and push |
| `main/src/main.ts` | applies `HostConfig` to host subsystems |
| `main/src/host-files/ConfigStore.ts` | persists raw JSON |

## See

- Objects: [App config](../objects/config-data/app-config.md), [HostConfig](../objects/ipc/host-config.md), [ConfigStore](../objects/host/config-store.md), [Server](../objects/host/server.md)
- Source: `renderer/src/web/Config.ts`
