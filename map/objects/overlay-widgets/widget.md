---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/overlay/Widget.vue
description: base frame: position, drag, visibility
verified: 2026-12-17 @ 038ff62
---

# Widget

Base wrapper component (`Widget.vue`) that gives every overlay widget its positioned frame, drag/move handle, pin/hide controls, and persistence back to `Config.widgets`.

## Why this shape

Every widget shares overlay positioning, drag-to-move, z-order, and visibility behavior; encapsulating that in `Widget.vue` keeps individual widgets focused on their domain UI.

## Shape

- Single-file Vue component (`renderer/src/web/overlay/Widget.vue`, 328 lines).
- Paired with widget config interfaces in `renderer/src/web/overlay/widgets.ts` and `interfaces.ts`.

Citations: `renderer/src/web/overlay/Widget.vue:1`, `renderer/src/web/overlay/widgets.ts:1`

## Connected to

- **owns:** none
- **owned-by:** [OverlayWindow (renderer)](overlay-root.md)
- **joins:** [App config](../config-data/app-config.md) (`Config.widgets`), all registered widgets
- **looks-like-but-is-not:** [OverlayWindow (main)](../host/overlay-window.md) (`Widget.vue` is a DOM container inside the single Electron overlay window)

## If you change this

- **Hits:** every widget component that wraps its template in `<Widget>`.
- **Does not hit:** `main/src/windowing/OverlayWindow.ts`.

## Surfaces

| Surface | Role |
|---|---|
| all widgets in `widget-registry.ts` | wrap their UI in `Widget.vue` |

## See

- Source: `renderer/src/web/overlay/Widget.vue`
