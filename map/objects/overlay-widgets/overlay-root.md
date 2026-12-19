---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/overlay/OverlayWindow.vue
description: Vue root that mounts widgets
verified: 2026-12-19 @ d228e00
---

# OverlayWindow (renderer)

The top-level Vue overlay shell (`OverlayWindow.vue`) that manages widget lifecycle, exclusive-widget visibility, focus state from `Host`, and mounts components from `widget-registry.ts`.

## Why this shape

`main/` owns a single transparent Electron window; `OverlayWindow.vue` coordinates which widgets are visible, handles `MAIN->OVERLAY::*` events, and provides `WidgetManager` context to child widgets.

## Shape

- Single-file Vue component (`renderer/src/web/overlay/OverlayWindow.vue`).
- Extracted helpers/composables:
  - `renderer/src/web/overlay/useWidgetManager.ts` (`WidgetManager`, visibility state, z-ordering, `poePanelWidth`)
  - `renderer/src/web/overlay/slice-lines.ts` (`sliceLastLines`)
- Mounted by `renderer/src/web/App.vue`.

Citations: `renderer/src/web/overlay/OverlayWindow.vue`, `renderer/src/web/overlay/useWidgetManager.ts`, `renderer/src/web/App.vue:1`

## Connected to

- **owns:** [Widget registry](widget-registry.md), [Widget](widget.md)
- **owned-by:** `renderer/src/web/App.vue`
- **joins:** [IpcEvent](../ipc/ipc-event.md) (`MAIN->OVERLAY::*`), [App config](../config-data/app-config.md)
- **looks-like-but-is-not:** [OverlayWindow (main)](../host/overlay-window.md) (`main/src/windowing/OverlayWindow.ts`, the Electron `BrowserWindow`)

## If you change this

- **Hits:** `renderer/src/web/overlay/Widget.vue`, `widget-registry.ts`, `renderer/src/web/App.vue`.
- **Does not hit:** `renderer/src/parser/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/App.vue` | mounts `OverlayWindow.vue` |

## See

- Source: `renderer/src/web/overlay/OverlayWindow.vue`
