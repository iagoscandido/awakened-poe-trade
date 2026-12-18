---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/map-check/MapCheck.vue
description: highlights dangerous map mods
verified: 2026-12-17 @ 038ff62
---

# Map check

Sub-panel (`MapCheck.vue`) rendered inside `WidgetItemCheck.vue` for map items, highlighting user-configured dangerous, warning, or desirable map modifiers.

## Why this shape

Players run custom mod-warning lists per build; matching `ParsedItem` stats against user rules in `prepare-map-stats.ts` gives immediate visual safety feedback before opening a map.

## Shape

- `MapCheck.vue` (147 lines), `prepare-map-stats.ts`, `MapStatButton.vue`, `settings-maps.vue`, `common.ts`.

Citations: `renderer/src/web/map-check/MapCheck.vue:1`, `renderer/src/web/map-check/prepare-map-stats.ts:1`

## Connected to

- **owns:** `prepare-map-stats.ts`, `MapStatButton.vue`, `settings-maps.vue`
- **owned-by:** [Item check](item-check.md)
- **joins:** [ParsedItem](../parser/parsed-item.md), [App config](../config-data/app-config.md)
- **looks-like-but-is-not:** a standalone registered widget (it is hosted inside `WidgetItemCheck.vue`)

## If you change this

- **Hits:** `renderer/src/web/item-check/WidgetItemCheck.vue`, `renderer/src/web/map-check/settings-maps.vue`.
- **Does not hit:** `renderer/src/web/price-check/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/item-check/WidgetItemCheck.vue` | renders `MapCheck.vue` for maps |

## See

- Source: `renderer/src/web/map-check/MapCheck.vue`
