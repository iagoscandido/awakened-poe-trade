---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/item-check/WidgetItemCheck.vue
description: item info, wiki and map-mod widget
verified: 2026-12-17 @ 038ff62
---

# Item check

The item-inspection widget (`WidgetItemCheck.vue`) that handles `MAIN->CLIENT::item-text` (`target: 'item-check'`), parses the item, and renders `MapCheck.vue` for maps or `ItemInfo.vue` (wiki, Craft of Exile, PoEDB links) for other items.

## Why this shape

Separating quick item inspection and map-mod safety checks from full trade price-checking gives players a fast, zero-API-call overlay triggered by its own hotkey.

## Shape

- Single-file Vue component (`renderer/src/web/item-check/WidgetItemCheck.vue`, 111 lines), registered in `widget-registry.ts:31`.
- Companion files: `ItemInfo.vue`, `hotkeyable-actions.ts`, `settings-item-check.vue`, `widget.ts`.

Citations: `renderer/src/web/item-check/WidgetItemCheck.vue:1`, `renderer/src/web/overlay/widget-registry.ts:31`

## Connected to

- **owns:** `ItemInfo.vue`, [Map check](map-check.md)
- **owned-by:** [Widget registry](widget-registry.md)
- **joins:** [Parser](../parser/parser.md), [IpcEvent](../ipc/ipc-event.md) (`MAIN->CLIENT::item-text`)
- **looks-like-but-is-not:** [PriceCheckWindow](price-check-window.md) (trade pricing)

## If you change this

- **Hits:** `renderer/src/web/map-check/MapCheck.vue`, `renderer/src/web/item-check/ItemInfo.vue`.
- **Does not hit:** `renderer/src/web/price-check/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/widget-registry.ts` | registers widget |

## See

- Source: `renderer/src/web/item-check/WidgetItemCheck.vue`
