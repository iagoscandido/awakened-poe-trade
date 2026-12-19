---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/background/Prices.ts
description: background price data from poe.ninja
verified: 2026-12-17 @ 038ff62
---

# poe.ninja prices

Global reactive store (`usePoeninja`) that periodically fetches currency and item price snapshots from poe.ninja for the active league and provides chaos/divine conversion and `displayRounding`.

## Why this shape

Instant price trends (`PriceTrend.vue`), chaos-to-divine conversion, and quick-price badges cannot wait for live trade API queries. Caching poe.ninja snapshots in background state gives zero-latency lookups across widgets.

## Shape

- `CurrencyValue` (`renderer/src/web/background/Prices.ts:24`).
- `usePoeninja = createGlobalState(...)` (`:30`).
- `displayRounding(value, fraction)` (`:229`).

Citations: `renderer/src/web/background/Prices.ts:24-30`, `renderer/src/web/background/Prices.ts:229`

## Connected to

- **owns:** `CurrencyValue`
- **owned-by:** none (global VueUse state)
- **joins:** [Leagues](../config-data/leagues.md), `renderer/src/games/poe2/prices.ts`, `renderer/src/games/types.ts` (`IGameAdapter.loadNinjaPrices`, `formatTradeVolume`), `renderer/src/web/price-check/trends/PriceTrend.vue`, `renderer/src/web/price-check/trends/getDetailsId.ts`, `renderer/src/web/ui/ItemQuickPrice.vue`
- **looks-like-but-is-not:** [Trade query](trade-query.md) (live official trade listings, not poe.ninja aggregates)

## If you change this

- **Hits:** `renderer/src/web/price-check/trends/PriceTrend.vue`, `renderer/src/web/ui/ItemQuickPrice.vue`, `renderer/src/web/item-search/WidgetItemSearch.vue`.
- **Does not hit:** `renderer/src/parser/`.

## Surfaces

| Surface | Role |
|---|---|
| `PriceTrend.vue`, `ItemQuickPrice.vue`, `WidgetItemSearch.vue` | reads prices / conversions |

## See

- Source: `renderer/src/web/background/Prices.ts`
