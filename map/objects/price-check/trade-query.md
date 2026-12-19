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

`pathofexile-trade.ts` is a thin barrel facade re-exporting from decomposed single-responsibility modules under `renderer/src/web/price-check/trade/`:

- `constants.ts`: `CATEGORY_TO_TRADE_ID`, `TOTAL_MODS_TEXT`, `INFLUENCE_PSEUDO_TEXT`.
- `types.ts`: `TradeRequest`, `SearchResult`, `FetchResult`, `PricingResult`, and helper types.
- `query-helpers.ts`: `getMinMax`, `weightedGroupToQuery`, `appendAndFilter`, `everyTradeIdToQuery`, `tradeIdToQuery`, `nameToQuery`.
- `internal-stat-filters.ts`: `applyInternalStatFilters` (`item.*` properties mapped through `IGameAdapter` filter groups).
- `mercenary-query.ts`: `appendMercenaryStatGroup`.
- `create-trade-request.ts`: `createTradeRequest(filters, stats, adapter?)`.
- `trade-client.ts`: `mapFetchResultToPricing`, `requestTradeResultList`, `requestResults`.

Citations: `renderer/src/web/price-check/trade/pathofexile-trade.ts:1-4`, `renderer/src/web/price-check/trade/create-trade-request.ts`, `renderer/src/web/price-check/trade/trade-client.ts`, `renderer/src/web/price-check/trade/query-helpers.ts`, `renderer/src/web/price-check/trade/internal-stat-filters.ts`, `renderer/src/web/price-check/trade/mercenary-query.ts`

## Connected to

- **owns:** `SearchResult`, `PricingResult`, `CATEGORY_TO_TRADE_ID`
- **owned-by:** [PriceCheckWindow](../overlay-widgets/price-check-window.md) (`TradeListing.vue`)
- **joins:** [Item filters](item-filters.md), [Stat filters](stat-filters.md), [RateLimiter](rate-limiter.md), [Leagues](../config-data/leagues.md), `main/src/proxy.ts`
- **looks-like-but-is-not:** [Bulk exchange](bulk-exchange.md) (separate `/exchange` endpoint for currency/stackables)

## If you change this

- **Hits:** `renderer/src/web/price-check/trade/` (`TradeListing.vue`, `TradeLinks.vue`, `create-trade-request.ts`, `trade-client.ts`).
- **Does not hit:** `renderer/src/parser/` or `renderer/src/web/background/Prices.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/trade/TradeListing.vue` | calls `createTradeRequest`, `requestTradeResultList`, `requestResults` |

## See

- Source: `renderer/src/web/price-check/trade/pathofexile-trade.ts`
