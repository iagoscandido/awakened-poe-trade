---
type: object
cluster: config-data
universe: live
status: verified
entity: renderer/src/web/Config.ts
description: the Config type, defaults and migrations
verified: 2026-12-19 @ d228e00
---

# App config

The reactive renderer `Config` singleton (`AppConfig`, `updateConfig`, `saveConfig`, `pushHostConfig`, `initConfig`, `defaultConfig`) that owns user settings, widget configs, and schema migrations.

## Why this shape

All UI settings and per-widget layouts live in one JSON document so the renderer can migrate old versions on load (`initConfig`), save atomically via `CLIENT->MAIN::save-config`, and project the `HostConfig` slice to `main/` via `pushHostConfig`.

## Shape

- `AppConfig()` / `AppConfig<T>(widgetType)` (`renderer/src/web/Config.ts:17-19`).
- `updateConfig` (`:27`), `saveConfig` (`:32`), `pushHostConfig` (`:50`), `switchGame` (`:62`), `initConfig` (`:79`), `poeWebApi` (`:108`).
- Decomposed modules under `renderer/src/web/config/`:
  - `types.ts` (`Config` interface)
  - `defaults.ts` (`defaultConfig`)
  - `migrations.ts` (`upgradeConfig`)
  - `host-projection.ts` (`getConfigForHost`)

Citations: `renderer/src/web/Config.ts:17-108`, `renderer/src/web/config/types.ts`, `renderer/src/web/config/defaults.ts`, `renderer/src/web/config/migrations.ts`, `renderer/src/web/config/host-projection.ts`

## Connected to

- **owns:** per-widget configs (`Config.widgets`)
- **owned-by:** none (global renderer state)
- **joins:** [HostConfig](../ipc/host-config.md), [ShortcutAction](../ipc/shortcut-action.md), [ConfigStore](../host/config-store.md), [Widget](../overlay-widgets/widget.md)
- **looks-like-but-is-not:** [HostConfig](../ipc/host-config.md) (only the subset `main/` needs)

## If you change this

- **Hits:** `renderer/src/web/settings/`, `renderer/src/web/config/` (`defaults.ts`, `migrations.ts`, `host-projection.ts`, `types.ts`), and `ipc/types.ts` if a host-level setting is added.
- **Does not hit:** `main/src/host-files/ConfigStore.ts` (stores opaque JSON string).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/settings/` | reads / writes |
| all widgets | read via `AppConfig(type)` |

## See

- Source: `renderer/src/web/Config.ts`
