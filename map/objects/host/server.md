---
type: object
cluster: host
universe: live
status: verified
entity: main/src/server.ts
description: HTTP + WebSocket server the renderer connects to
verified: 2026-12-17 @ 038ff62
---

# Server

Local HTTP and WebSocket server (`main/src/server.ts`) that serves the built renderer assets, `/config`, `/uploads`, `/proxy`, and routes typed `IpcEvent` messages over WebSocket via `eventPipe`.

## Why this shape

Using a local HTTP/WS server instead of Electron `ipcMain` lets both the Electron overlay window and an external browser tab connect to the same host process using identical `IpcEvent` messages.

## Shape

- `main/src/server.ts`: HTTP + WebSocket wiring exporting `server`, `onEventAnyClient`, `sendEventTo`, `ServerEvents`, `eventPipe`, `startServer`.
- Extracted helpers under `main/src/server/`:
  - `static-handler.ts` (`attachStaticHandler`, preserving `ISS-02` behavior)
  - `config-route.ts` (`attachConfigRoute`)
  - `listen-args.ts` (`resolveListenOptions`)

Citations: `main/src/server.ts`, `main/src/server/static-handler.ts`, `main/src/server/config-route.ts`, `main/src/server/listen-args.ts`

## Connected to

- **owns:** [ConfigStore](config-store.md), `main/src/host-files/file-uploads.ts`
- **owned-by:** `main/src/main.ts`
- **joins:** [IpcEvent](../ipc/ipc-event.md), [HostState](../ipc/host-state.md), [AppUpdater](app-updater.md), `main/src/proxy.ts`, `renderer/src/web/background/IPC.ts`
- **looks-like-but-is-not:** `main/src/proxy.ts` (`HttpProxy` attaches `/proxy` routes onto `server` for external trade/poe.ninja requests)

## If you change this

- **Hits:** `main/src/main.ts`, `renderer/src/web/background/IPC.ts`, `main/src/proxy.ts`.
- **Does not hit:** `renderer/src/parser/`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/` subsystems | reads / writes via `eventPipe` |
| `renderer/src/web/background/IPC.ts` | connects over HTTP + WS |

## See

- Source: `main/src/server.ts`
