---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/trade/RateLimiter.ts
description: honours trade API rate-limit headers
verified: 2026-12-17 @ 038ff62
---

# RateLimiter

Client-side rate-limit queue (`RateLimiter`, `ResourceHandle`) that parses `X-Rate-Limit-*` response headers from the official Path of Exile Trade API and delays requests to avoid temporary IP bans.

## Why this shape

GGG enforces multi-window sliding rate limits per endpoint; exceeding them triggers 429 penalties. Tracking the server's own limit headers in a shared limiter lets `TradeListing` and `TradeBulk` queue cleanly and display remaining cooldown in `RateLimiterState.vue`.

## Shape

- `RateLimiter` class (`renderer/src/web/price-check/trade/RateLimiter.ts:7`).
- `ResourceHandle` internal class (`:135`).

Citations: `renderer/src/web/price-check/trade/RateLimiter.ts:7`, `renderer/src/web/price-check/trade/RateLimiter.ts:135`

## Connected to

- **owns:** `ResourceHandle`
- **owned-by:** none (shared by trade modules)
- **joins:** [Trade query](trade-query.md), [Bulk exchange](bulk-exchange.md), `renderer/src/web/price-check/trade/RateLimiterState.vue`
- **looks-like-but-is-not:** `renderer/src/web/price-check/trade/artificial-slowdown.ts` (intentional UI debounce, not server header enforcement)

## If you change this

- **Hits:** `renderer/src/web/price-check/trade/pathofexile-trade.ts`, `pathofexile-bulk.ts`, `RateLimiterState.vue`.
- **Does not hit:** `renderer/src/web/background/Prices.ts` (poe.ninja).

## Surfaces

| Surface | Role |
|---|---|
| `pathofexile-trade.ts`, `pathofexile-bulk.ts` | waits on limiter before fetch |
| `RateLimiterState.vue` | reads queue state for UI |

## See

- Source: `renderer/src/web/price-check/trade/RateLimiter.ts`
