---
type: object
cluster: parser
universe: live
status: verified
entity: renderer/src/parser/modifiers.ts
description: parsed modifier and stat structures
verified: 2026-12-17 @ 038ff62
---

# Modifiers

The aggregation layer (`sumStatsByModType`, `statSourcesTotal`, `translateStatWithRoll`) and enums (`ModifierType`, `ModifierMechanic`) that combine `ParsedModifier` lists into `StatCalculated` totals.

## Why this shape

An item can have multiple modifiers contributing to the same stat (for example, hybrid +life and flat +life explicits), and catalyst/enchant quality can scale individual rolls (`applyIncr`). Grouping by `(stat.ref, ModifierType)` preserves source breakdown for UI display while giving filter builders a single summed roll.

## Shape

- `StatCalculated`, `StatSource`, `StatRoll` interfaces (`renderer/src/parser/modifiers.ts:6-22`).
- `sumStatsByModType(mods)`: groups stats by `stat.ref` and `mod.info.type`, applying `applyIncr` (`:24-63`).
- `statSourcesTotal(sources, mode)`: sums or takes max across `StatSource[]` (`:65-86`).
- `translateStatWithRoll(calc, roll)`: picks the matching `StatMatcher` string and negation/decimal flags (`:88-117`).
- `ModifierType` (`:119-130`) and `ModifierMechanic` (`:132-150`) enums.

Citations: `renderer/src/parser/modifiers.ts:6-150`

## Connected to

- **owns:** `StatCalculated`, `ModifierType`, `ModifierMechanic`
- **owned-by:** [ParsedItem](parsed-item.md) (`statsByType`)
- **joins:** [Advanced mod description](advanced-mod-desc.md) (`applyIncr`), [Stat translations](stat-translations.md) (`ParsedStat`), [Stat filters](../price-check/stat-filters.md), [Pseudo stats](../price-check/pseudo-stats.md)
- **looks-like-but-is-not:** [Pseudo stats](../price-check/pseudo-stats.md) (pseudo stats combine across different stats/types for trade queries; `sumStatsByModType` only sums identical `stat.ref` within the same `ModifierType`)

## If you change this

- **Hits:** `renderer/src/parser/Parser.ts`, `renderer/src/web/price-check/filters/create-stat-filters.ts`, `renderer/src/web/price-check/filters/pseudo/`.
- **Does not hit:** `renderer/src/parser/stat-translations.ts` (raw line matching).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/parser/Parser.ts` | calls `sumStatsByModType` |
| `renderer/src/web/price-check/filters/` | reads `StatCalculated`, calls `statSourcesTotal` / `translateStatWithRoll` |

## See

- Source: `renderer/src/parser/modifiers.ts`
