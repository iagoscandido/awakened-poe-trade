---
type: object
cluster: config-data
universe: live
status: verified
entity: renderer/src/web/background/Leagues.ts
description: league list and selection
verified: 2026-12-17 @ 038ff62
---

# Leagues

Global reactive state (`useLeagues`) that fetches active Path of Exile trade leagues from the official API and tracks the currently selected league.

## Why this shape

Trade queries, bulk exchange, poe.ninja prices, and poeprices.info predictions all require a valid league identifier. Centralizing league fetching and fallback (`PERMANENT_SC`) avoids duplicate requests and stale league names across features.

## Shape

- `PERMANENT_SC` (`renderer/src/web/background/Leagues.ts:7`).
- `useLeagues = createGlobalState(...)` (`renderer/src/web/background/Leagues.ts:21`).

Citations: `renderer/src/web/background/Leagues.ts:7`, `renderer/src/web/background/Leagues.ts:21`

## Connected to

- **owns:** none
- **owned-by:** none (global VueUse state)
- **joins:** [App config](app-config.md) (`leagueId`), [Trade query](../price-check/trade-query.md), [Bulk exchange](../price-check/bulk-exchange.md), [poe.ninja prices](../price-check/poe-ninja-prices.md), [Price prediction](../price-check/price-prediction.md)
- **looks-like-but-is-not:** [Game data](game-data.md) (static files on disk; leagues are fetched live over HTTP)

## If you change this

- **Hits:** `renderer/src/web/price-check/trade/`, `renderer/src/web/background/Prices.ts`, `renderer/src/web/settings/general.vue`.
- **Does not hit:** `renderer/src/parser/` or `main/src/`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/` | reads selected league |
| `renderer/src/web/background/Prices.ts` | reads selected league |

## See

- Source: `renderer/src/web/background/Leagues.ts`
