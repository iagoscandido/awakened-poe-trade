---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/filters/create-item-filters.ts
description: base type, rarity, sockets, level filters
verified: 2026-12-19 @ d228e00
---

# Item filters

Builds the non-stat `ItemFilters` (`createFilters`) from a `ParsedItem`—rarity, base/name, item level, sockets/links, quality, corrupted, influences, map/heist/gem properties, and trade defaults.

## Why this shape

Separating item-property filters from stat filters (`create-stat-filters.ts`) keeps base-type and league-mechanic filter rules independent of modifier roll math, while still feeding the same `TradeRequest` builder.

## Shape

- `createFilters(item, opts, adapter?)` (`renderer/src/web/price-check/filters/create-item-filters.ts`), decomposed into `tryBuildSimpleItemFilters`, `applySearchIdentity`, `applyPropertyAndFlagFilters`, `applyItemLevelAndSpecialFilters`.
- Extracted helpers under `renderer/src/web/price-check/filters/item-filters/`:
  - `brackets.ts` (`floorToBracket`, `ceilToBracket`)
  - `gem-filters.ts` (`SPECIAL_SUPPORT_GEM`, `createGemFilters`, `tradeName`, `ICreateItemFilterOptions`)
- Filter types live in `renderer/src/web/price-check/filters/interfaces.ts`.

Citations: `renderer/src/web/price-check/filters/create-item-filters.ts`, `renderer/src/web/price-check/filters/item-filters/brackets.ts`, `renderer/src/web/price-check/filters/item-filters/gem-filters.ts`

## Connected to

- **owns:** none (types in `filters/interfaces.ts`)
- **owned-by:** [Filter presets](presets.md)
- **joins:** [ParsedItem](../parser/parsed-item.md), [Trade query](trade-query.md), [Bulk exchange](bulk-exchange.md)
- **looks-like-but-is-not:** [Stat filters](stat-filters.md) (which builds modifier/roll filters, not base item properties)

## If you change this

- **Hits:** `renderer/src/web/price-check/filters/interfaces.ts`, `renderer/src/web/price-check/filters/FiltersBlock.vue`, `renderer/src/web/price-check/trade/pathofexile-trade.ts`.
- **Does not hit:** `renderer/src/parser/Parser.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/filters/create-presets.ts` | calls `createFilters` |
| `renderer/src/web/price-check/trade/pathofexile-trade.ts` | reads `ItemFilters` |

## See

- Source: `renderer/src/web/price-check/filters/create-item-filters.ts`
