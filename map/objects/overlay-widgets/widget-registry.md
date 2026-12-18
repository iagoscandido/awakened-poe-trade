---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/overlay/widget-registry.ts
description: list of widget components the overlay can mount
verified: 2026-12-17 @ 038ff62
---

# Widget registry

Central list (`registry.widgets`) of all Vue widget components that `OverlayWindow.vue` can mount and instantiate from `Config.widgets`.

## Why this shape

Decoupling widget registration from `OverlayWindow.vue` lets each widget declare its own `widget` metadata (type, default instances, settings tab) while the overlay shell mounts them uniformly.

## Shape

- `registry` (`renderer/src/web/overlay/widget-registry.ts:15`).
- Registers 9 widgets: `WidgetMenu`, `WidgetSettings`, `WidgetItemSearch`, `WidgetTimer`, `WidgetStashSearch`, `PriceCheckWindow`, `WidgetItemCheck`, `WidgetImageStrip`, `WidgetDelveGrid` (`:24-33`).

Citations: `renderer/src/web/overlay/widget-registry.ts:15-33`

## Connected to

- **owns:** none (references widget components)
- **owned-by:** [OverlayWindow (renderer)](overlay-root.md)
- **joins:** [PriceCheckWindow](price-check-window.md), [Item check](item-check.md), [Item search](item-search.md), [Stash search](stash-search.md), [Stopwatch](stopwatch.md), [App config](../config-data/app-config.md)
- **looks-like-but-is-not:** `renderer/src/web/ui/` (plain reusable UI primitives, not overlay widgets)

## If you change this

- **Hits:** `renderer/src/web/overlay/OverlayWindow.vue`, `renderer/src/web/Config.ts` (if adding a new default widget).
- **Does not hit:** `main/src/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/OverlayWindow.vue` | reads `registry.widgets` |

## See

- Source: `renderer/src/web/overlay/widget-registry.ts`
