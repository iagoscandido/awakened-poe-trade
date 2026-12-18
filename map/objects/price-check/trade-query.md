---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/trade/pathofexile-trade.ts
description: official trade API search and fetch
verified: 2026-12-17 @ 038ff62
---

# Trade query

Client for the official Path of Exile Trade API (`createTradeRequest`, `requestTradeResultList`, `requestResults`) that translates `ItemFilters` + `StatFilter[]` into a trade search query and fetches listing details.

## Why this shape

The official trade API is a two-step protocol (POST search -> list of item IDs -> GET fetch in batches) guarded by strict rate limits. Keeping request construction, category mapping (`CATEGORY_TO_TRADE_ID`), and result normalization in one module isolates UI components from API payload changes.

## Shape

- `CATEGORY_TO_TRADE_ID` (`renderer/src/web/price-check/trade/pathofexile-trade.ts:13`).
- `SearchResult` (`:218`), `PricingResult` (`:254`).
- `createTradeRequest(filters, stats)` (`:273`), `requestTradeResultList(body, leagueId)` (`:785`), `requestResults(...)` (`:819`).

Citations: `renderer/src/web/price-check/trade/pathofexile-trade.ts:13`, `renderer/src/web/price-check/trade/pathofexile-trade.ts:218-273`, `renderer/src/web/price-check/trade/pathofexile-trade.ts:785-819`

## Connected to

- **owns:** `SearchResult`, `PricingResult`, `CATEGORY_TO_TRADE_ID`
- **owned-by:** [PriceCheckWindow](../overlay-widgets/price-check-window.md) (`TradeListing.vue`)
- **joins:** [Item filters](item-filters.md), [Stat filters](stat-filters.md), [RateLimiter](rate-limiter.md), [Leagues](../config-data/leagues.md), `main/src/proxy.ts`
- **looks-like-but-is-not:** [Bulk exchange](bulk-exchange.md) (separate `/exchange` endpoint for currency/stackables)

## If you change this

- **Hits:** `renderer/src/web/price-check/trade/TradeListing.vue`, `renderer/src/web/price-check/trade/TradeLinks.vue`.
- **Does not hit:** `renderer/src/parser/` or `renderer/src/web/background/Prices.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/trade/TradeListing.vue` | calls `createTradeRequest`, `requestTradeResultList`, `requestResults` |

## See

- Source: `renderer/src/web/price-check/trade/pathofexile-trade.ts`
