---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/trade/pathofexile-bulk.ts
description: official bulk exchange API
verified: 2026-12-17 @ 038ff62
---

# Bulk exchange

Client for the official Path of Exile Bulk Item Exchange API (`createTradeRequest`, `execBulkSearch`) used to price stackable currency, fragments, scarabs, and maps in bulk.

## Why this shape

Bulk exchange uses a different endpoint (`/api/trade/exchange/<league>`), request shape (`want`/`have`/`minimum`), and single-step response format than regular item search.

## Shape

- `PricingResult` (`renderer/src/web/price-check/trade/pathofexile-bulk.ts:45`), `BulkSearch` (`:112`).
- `createTradeRequest(filters, item, have)` (`:119`), `execBulkSearch(...)` (`:140`).

Citations: `renderer/src/web/price-check/trade/pathofexile-bulk.ts:45`, `renderer/src/web/price-check/trade/pathofexile-bulk.ts:112-140`

## Connected to

- **owns:** `BulkSearch`
- **owned-by:** [PriceCheckWindow](../overlay-widgets/price-check-window.md) (`TradeBulk.vue`)
- **joins:** [Item filters](item-filters.md), [ParsedItem](../parser/parsed-item.md), [RateLimiter](rate-limiter.md), [Leagues](../config-data/leagues.md)
- **looks-like-but-is-not:** [Trade query](trade-query.md) (regular item search)

## If you change this

- **Hits:** `renderer/src/web/price-check/trade/TradeBulk.vue`.
- **Does not hit:** `renderer/src/web/price-check/trade/TradeListing.vue` or `renderer/src/web/price-check/filters/create-stat-filters.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/trade/TradeBulk.vue` | calls `execBulkSearch` |

## See

- Source: `renderer/src/web/price-check/trade/pathofexile-bulk.ts`
