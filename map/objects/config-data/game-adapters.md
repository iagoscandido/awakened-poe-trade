---
type: object
cluster: config-data
universe: live
status: verified
entity: renderer/src/games/index.ts
description: strategy adapters isolating PoE 1 and PoE 2 endpoints and rules
verified: 2026-12-17 @ 038ff62
---

# Game adapters

Strategy module (`renderer/src/games/`) providing `IGameAdapter` implementations (`poe1Adapter`, `poe2Adapter`) selected via `getGameAdapter(game)` so PoE 1 and PoE 2 differences stay isolated from UI, data, league, and trade modules.

## Why this shape

Scattering `if (AppConfig().game === 'poe2')` checks across trade, leagues, data loading, and prices makes both games fragile. Centralizing game-specific URLs, data paths, `client_strings.js` normalization, and filter rules in `poe1.ts` and `poe2.ts` keeps each game's behavior in one file.

## Shape

- `IGameAdapter`, `IGameLeague` (`renderer/src/games/types.ts`).
- `poe1Adapter` (`renderer/src/games/poe1.ts`).
- `poe2Adapter` (`renderer/src/games/poe2.ts`).
- `getGameAdapter(game)` (`renderer/src/games/index.ts`).

Citations: `renderer/src/games/types.ts:15`, `renderer/src/games/poe1.ts:14`, `renderer/src/games/poe2.ts:15`, `renderer/src/games/index.ts:19`

## Connected to

- **owns:** `renderer/src/games/types.ts`, `poe1.ts`, `poe2.ts`
- **owned-by:** none (shared renderer strategy layer)
- **joins:** [Game data](game-data.md), [Leagues](leagues.md), [Trade query](../price-check/trade-query.md), [Bulk exchange](../price-check/bulk-exchange.md), [poe.ninja prices](../price-check/poe-ninja-prices.md)
- **looks-like-but-is-not:** [App config](app-config.md) (`Config` stores which game is active; `games/` defines how that game behaves)

## If you change this

- **Hits:** `renderer/src/assets/data/index.ts`, `renderer/src/web/background/Leagues.ts`, `Prices.ts`, `renderer/src/web/price-check/trade/`.
- **Does not hit:** `main/src/` (window detection lives in `GameWindow.ts`).

## Surfaces

| Surface | Role |
|---|---|
| `data/index.ts`, `Leagues.ts`, `Prices.ts`, `trade/` | reads adapter methods via `getGameAdapter()` |

## See

- Source: `renderer/src/games/index.ts`
- References: [poe.ninja API](../../references/poe-ninja-api.md), [PoE2DB & PoE 2 Data](../../references/poe2db-and-data.md)
