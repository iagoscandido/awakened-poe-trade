---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/filters/create-stat-filters.ts
description: trade stat filters built from parsed mods
verified: 2026-12-19 @ d228e00
---

# Stat filters

Converts `ParsedItem.statsByType` into interactive `StatFilter[]` (`initUiModFilters`, `createExactStatFilters`, `calculatedStatToFilter`) with min/max roll bounds, default enabled state, and trade stat IDs.

## Why this shape

Raw `StatCalculated` entries cannot be sent directly to the trade API: they need roll-range clamping, pseudo-stat folding, and UI-toggle defaults tailored to item rarity and category.

## Shape

- `create-stat-filters.ts` exports `FiltersCreationContext`, `initUiModFilters(item, opts, adapter?)`, and re-exports `calculatedStatToFilter` and `createExactStatFilters`.
- Decomposed modules under `renderer/src/web/price-check/filters/stat-filters/`:
  - `roll-adjustments.ts` (`filterFillMinMax`, `filterAdjustmentForNegate`)
  - `calculated-filter.ts` (`calculatedStatToFilter`)
  - `exact-filters.ts` (`createExactStatFilters`)
  - `visibility-rules.ts` (`hideNotVariableStat`, reading `IGameAdapter.shouldHideFixedStats`)
  - `special-rules.ts` (`applyClusterJewelRules`, `applyFlaskRules`, `showHasEmptyModifier`)
  - `defaults.ts` (`enableAllFilters`, `enableGoodRolledFilters`)
  - `final-tweaks.ts` (`finalFilterTweaks`, reading `IGameAdapter.shouldHideUniqueBaseImplicits`)

Citations: `renderer/src/web/price-check/filters/create-stat-filters.ts`, `renderer/src/web/price-check/filters/stat-filters/`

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
