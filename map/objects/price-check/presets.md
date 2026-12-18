---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/filters/create-presets.ts
description: named filter sets shown as tabs
verified: 2026-12-17 @ 038ff62
---

# Filter presets

Builder (`createPresets`) that produces the named filter tabs (e.g., Base item vs Pseudo/Exact presets) shown at the top of `CheckedItem.vue` for a given `ParsedItem`.

## Why this shape

Some items (like synthesized/influenced bases or unique jewels) can be priced either as a crafting base or by their rolled mods. Packaging `ItemFilters` + `StatFilter[]` into selectable presets lets the user switch search strategies in one click.

## Shape

- `createPresets(item, opts)` (`renderer/src/web/price-check/filters/create-presets.ts:14`).

Citations: `renderer/src/web/price-check/filters/create-presets.ts:14`

## Connected to

- **owns:** [Item filters](item-filters.md), [Stat filters](stat-filters.md)
- **owned-by:** [PriceCheckWindow](../overlay-widgets/price-check-window.md) (`CheckedItem.vue`)
- **joins:** [ParsedItem](../parser/parsed-item.md)
- **looks-like-but-is-not:** [Item filters](item-filters.md) (one preset wraps both item filters and stat filters)

## If you change this

- **Hits:** `renderer/src/web/price-check/CheckedItem.vue`.
- **Does not hit:** `renderer/src/web/price-check/trade/pathofexile-trade.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/CheckedItem.vue` | calls `createPresets` |

## See

- Source: `renderer/src/web/price-check/filters/create-presets.ts`
