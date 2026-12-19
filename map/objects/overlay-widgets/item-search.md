---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/item-search/WidgetItemSearch.vue
description: search by name widget
verified: 2026-12-17 @ 038ff62
---

# Item search

Name-search widget (`WidgetItemSearch.vue`) that lets players look up items by name against `Game data` + `poe.ninja` prices and also receives `MAIN->CLIENT::ocr-text` results for Heist gems.

## Why this shape

Allows pricing or starring items without having them in inventory to `Ctrl+C`, and provides the UI target for Heist OCR scans.

## Shape

- Single-file Vue component (`renderer/src/web/item-search/WidgetItemSearch.vue`), registered in `widget-registry.ts:28`.
- Search, pinning, and OCR fuzzy matching extracted into `renderer/src/web/item-search/search-logic.ts` (`ISelectedItem`, `useSelectedItems`, `findItems`, `fuzzyFindHeistGem`).

Citations: `renderer/src/web/item-search/WidgetItemSearch.vue`, `renderer/src/web/item-search/search-logic.ts`, `renderer/src/web/overlay/widget-registry.ts:28`

## Connected to

- **owns:** `settings-item-search.vue`, `widget.ts`
- **owned-by:** [Widget registry](widget-registry.md)
- **joins:** [Game data](../config-data/game-data.md), [poe.ninja prices](../price-check/poe-ninja-prices.md), [Vision / OCR](../host/vision-ocr.md) (`MAIN->CLIENT::ocr-text`)
- **looks-like-but-is-not:** [Stash search](stash-search.md) (types filter strings into the in-game stash search box)

## If you change this

- **Hits:** `renderer/src/web/item-search/settings-item-search.vue`.
- **Does not hit:** `renderer/src/parser/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/widget-registry.ts` | registers widget |

## See

- Source: `renderer/src/web/item-search/WidgetItemSearch.vue`
