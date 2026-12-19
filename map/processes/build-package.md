---
type: process
status: verified
description: CI and local build pipeline for renderer, main, and electron-builder
verified: 2026-12-19 @ d228e00
consumes:
  - ../objects/config-data/game-data.md
  - ../objects/config-data/i18n.md
produces:
  - ../objects/host/server.md
---

# build-package

Builds the Vue renderer bundle, compiles the Electron main process, and packages desktop installers for Windows, Linux, and macOS.

## Input -> Movement -> Output

Source files in `renderer/`, `main/`, and `ipc/` plus static data in `renderer/public/data/` are linted and compiled into `renderer/dist` and `main/dist`. `electron-builder` packages both into OS-specific installers and update metadata (`latest*.yml`).

## Why this shape

`main/` bundles and serves `renderer/dist` at runtime (`main/src/server/static-handler.ts`, wired in `main/src/server.ts`), so `renderer` must build first; CI splits `renderer` (single Ubuntu job) from `package` (Windows/Linux/macOS matrix) and passes `renderer/dist` as an artifact.

## Steps

1. In `renderer/`: `npm ci`, `npm run lint`, `npm run build` (`vue-tsc --noEmit && vite build`) -> `renderer/dist` (`.github/workflows/main.yml:22-27`, `renderer/package.json`).
2. In `main/`: `npm ci` (runs `patch-package --patch-dir build` on `postinstall`), `npm run build` (`tsc --noEmit && node build/script.mjs --prod`) (`.github/workflows/main.yml:45-48`, `main/package.json`).
3. In `main/`: `npm run package` (`electron-builder build` using `main/electron-builder.yml`) produces installers and `latest*.yml` (`.github/workflows/main.yml:49-60`).

## If you change this

- **Hits:** `.github/workflows/main.yml`, `main/electron-builder.yml`, `main/build/script.mjs`, `renderer/vite.config.mts`.
- **Does not hit:** `docs/` (built separately by `.github/workflows/pages.yml`).

## Surfaces

| Surface | Role |
|---|---|
| `.github/workflows/main.yml` | runs CI build and matrix packaging |
| `DEVELOPING.md` | documents local build commands |

## See

- Objects: [Server](../objects/host/server.md), [AppUpdater](../objects/host/app-updater.md)
- Source: `.github/workflows/main.yml`
