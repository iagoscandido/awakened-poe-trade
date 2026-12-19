---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/filters/pseudo/index.ts
description: trade-site pseudo stats computed from mods
verified: 2026-12-17 @ 038ff62
---

# Pseudo stats

Aggregator (`filterPseudo`) that combines multiple item modifiers into Path of Exile trade-site pseudo stats (such as total elemental resistances, total life, or specialized rules for flasks, maps, heist, timeless jewels, anointments, and mercenaries).

## Why this shape

Searching for exact individual resistance or life mods misses equivalent items on trade. Computing pseudo totals during filter creation lets the user search by aggregate value while hiding or grouping the underlying raw mods.

## Shape

- `filterPseudo(ctx: FiltersCreationContext)` (`renderer/src/web/price-check/filters/pseudo/index.ts`).
- Declarative rule table in `renderer/src/web/price-check/filters/pseudo/rules.ts` (`PSEUDO_RULES`, `IPseudoRule`).
- Equipment property synthesis split into `item-property.ts` (facade), `equipment-common.ts`, `equipment-armour.ts`, and `equipment-weapon.ts`.
- Specialized rule modules in `renderer/src/web/price-check/filters/pseudo/` (`anointments.ts`, `atzoatl-rules.ts`, `flasks.ts`, `heist.ts`, `maps.ts`, `mercenary.ts`, `reflection-rules.ts`, `timeless-jewel.ts`).

Citations: `renderer/src/web/price-check/filters/pseudo/index.ts`, `renderer/src/web/price-check/filters/pseudo/rules.ts`, `renderer/src/web/price-check/filters/pseudo/item-property.ts`

## Connected to

- **owns:** rule modules under `renderer/src/web/price-check/filters/pseudo/`
- **owned-by:** [Stat filters](stat-filters.md)
- **joins:** [Modifiers](../parser/modifiers.md), [Game data](../config-data/game-data.md) (`pseudoStatByRef`)
- **looks-like-but-is-not:** [Modifiers](../parser/modifiers.md) (`sumStatsByModType` only sums identical `stat.ref` within one `ModifierType`)

## If you change this

- **Hits:** `renderer/src/web/price-check/filters/create-stat-filters.ts`.
- **Does not hit:** `renderer/src/parser/Parser.ts` or `main/src/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/filters/create-stat-filters.ts` | calls `filterPseudo` |

## See

- Source: `renderer/src/web/price-check/filters/pseudo/index.ts`
