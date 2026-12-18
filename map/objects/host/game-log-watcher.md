---
type: object
cluster: host
universe: live
status: verified
entity: main/src/host-files/GameLogWatcher.ts
description: tails the game Client.txt log
verified: 2026-12-17 @ 038ff62
---

# GameLogWatcher

File watcher (`GameLogWatcher`) in `main/` that tails PoE's `Client.txt` and streams new lines to the renderer via `MAIN->CLIENT::game-log`.

## Why this shape

Features like trade whisper notifications and zone/league detection rely on lines appended to `Client.txt`, which only the main process can read from disk.

## Shape

- `GameLogWatcher` class (`main/src/host-files/GameLogWatcher.ts:19`), created in `main/src/main.ts:32` and restarted on config updates (`main/src/main.ts:46`).
- Emits `MAIN->CLIENT::game-log` (`ipc/types.ts:161-164`).

Citations: `main/src/host-files/GameLogWatcher.ts:19`, `main/src/main.ts:32`, `main/src/main.ts:46`

## Connected to

- **owns:** none
- **owned-by:** `main/src/main.ts`
- **joins:** [Server](server.md) (`eventPipe`), [HostConfig](../ipc/host-config.md) (`clientLog`), `renderer/src/web/client-log/client-log.ts`
- **looks-like-but-is-not:** [GameConfig](game-config.md) (reads PoE's INI config once, not `Client.txt`)

## If you change this

- **Hits:** `main/src/main.ts`, `renderer/src/web/client-log/client-log.ts`.
- **Does not hit:** `renderer/src/parser/` or `main/src/host-files/ConfigStore.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/main.ts` | configures (`restart`) |
| `renderer/src/web/client-log/client-log.ts` | reads (via `MAIN->CLIENT::game-log`) |

## See

- Source: `main/src/host-files/GameLogWatcher.ts`
