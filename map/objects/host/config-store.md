---
type: object
cluster: host
universe: live
status: verified
entity: main/src/host-files/ConfigStore.ts
description: persists app config JSON on disk
verified: 2026-12-19 @ d228e00
---

# ConfigStore

Disk persistence helper (`ConfigStore`) in `main/` that loads and saves the renderer's serialized `Config` JSON string in the user data directory.

## Why this shape

The renderer runs in a browser context (or Electron renderer) and has no direct filesystem access. `ConfigStore` treats the config payload as an opaque string so schema migrations stay entirely in `renderer/src/web/Config.ts`.

## Shape

- `ConfigStore` class (`main/src/host-files/ConfigStore.ts`), used by `main/src/server.ts` to serve `HostState.contents` and handle `CLIENT->MAIN::save-config`.
- Isolates per-game files (`config-poe1.json`, `config-poe2.json`) and `game-profile.json`, using shared `normalizeGameVersion` and `migrateLegacyConfig` helpers.

Citations: `main/src/host-files/ConfigStore.ts`, `main/src/server.ts`

## Connected to

- **owns:** `config.json` on disk
- **owned-by:** [Server](server.md)
- **joins:** [HostState](../ipc/host-state.md) (`contents`), [App config](../config-data/app-config.md)
- **looks-like-but-is-not:** [HostConfig](../ipc/host-config.md) (typed subset pushed to `main/` at runtime; not what `ConfigStore` parses)

## If you change this

- **Hits:** `main/src/server.ts`.
- **Does not hit:** `renderer/src/web/Config.ts` schema or migrations.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/server.ts` | reads / writes |

## See

- Source: `main/src/host-files/ConfigStore.ts`
