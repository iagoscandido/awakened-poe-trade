---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/filters/create-stat-filters.ts
description: trade stat filters built from parsed mods
verified: 2026-12-17 @ 038ff62
---

# Stat filters

Converts `ParsedItem.statsByType` into interactive `StatFilter[]` (`initUiModFilters`, `createExactStatFilters`, `calculatedStatToFilter`) with min/max roll bounds, default enabled state, and trade stat IDs.

## Why this shape

Raw `StatCalculated` entries cannot be sent directly to the trade API: they need roll-range clamping, pseudo-stat folding, and UI-toggle defaults tailored to item rarity and category.

## Shape

- `FiltersCreationContext` (`renderer/src/web/price-check/filters/create-stat-filters.ts:18`).
- `createExactStatFilters` (`:26`), `initUiModFilters` (`:141`), `calculatedStatToFilter` (`:195`).

Citations: `renderer/src/web/price-check/filters/create-stat-filters.ts:18-26`, `renderer/src/web/price-check/filters/create-stat-filters.ts:141`, `renderer/src/web/price-check/filters/create-stat-filters.ts:195`

## Connected to

- **owns:** `FiltersCreationContext`
- **owned-by:** [Filter presets](presets.md)
- **joins:** [Modifiers](../parser/modifiers.md), [Pseudo stats](pseudo-stats.md), [Trade query](trade-query.md)
- **looks-like-but-is-not:** [Item filters](item-filters.md) (base item properties)

## If you change this

- **Hits:** `renderer/src/web/price-check/filters/pseudo/index.ts`, `renderer/src/web/price-check/filters/FilterModifier.vue`, `renderer/src/web/price-check/trade/pathofexile-trade.ts`.
- **Does not hit:** `renderer/src/parser/stat-translations.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/filters/create-presets.ts` | calls `initUiModFilters` |
| `renderer/src/web/price-check/filters/FilterModifier.vue` | renders and mutates `StatFilter` |

## See

- Source: `renderer/src/web/price-check/filters/create-stat-filters.ts`
