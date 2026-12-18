---
type: object
cluster: host
universe: live
status: verified
entity: main/src/host-files/GameConfig.ts
description: reads the game's own config (keybinds)
verified: 2026-12-17 @ 038ff62
---

# GameConfig

Reader (`GameConfig`) in `main/` that parses Path of Exile's `production_Config.ini` to discover the player's in-game keybinds (such as show-advanced-mod-descriptions or overlay conflicts).

## Why this shape

`Shortcuts` and `OverlayVisibility` need to respect the player's PoE keybindings without asking the user to duplicate them in app settings.

## Shape

- `GameConfig` class (`main/src/host-files/GameConfig.ts:20`), created in `main/src/main.ts:33` and reloaded via `gameConfig.readConfig(cfg.gameConfig ?? '')` (`main/src/main.ts:47`).

Citations: `main/src/host-files/GameConfig.ts:20`, `main/src/main.ts:33`, `main/src/main.ts:47`

## Connected to

- **owns:** none
- **owned-by:** `main/src/main.ts`
- **joins:** [Shortcuts](shortcuts.md), [HostConfig](../ipc/host-config.md) (`gameConfig`), `main/src/windowing/OverlayVisibility.ts`
- **looks-like-but-is-not:** [ConfigStore](config-store.md) (stores Awakened PoE Trade's own config, not PoE's INI)

## If you change this

- **Hits:** `main/src/shortcuts/Shortcuts.ts`, `main/src/windowing/OverlayVisibility.ts`, `main/src/main.ts`.
- **Does not hit:** `renderer/src/web/Config.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/shortcuts/Shortcuts.ts` | reads |
| `main/src/windowing/OverlayVisibility.ts` | reads |

## See

- Source: `main/src/host-files/GameConfig.ts`
