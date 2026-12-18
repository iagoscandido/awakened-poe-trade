# Path of Exile 2 Trade API v2 Reference

Reference for the official Path of Exile 2 Trade API (`/api/trade2/...`) used by `renderer/src/games/poe2.ts`, `renderer/src/web/price-check/trade/pathofexile-trade.ts`, `pathofexile-bulk.ts`, and `renderer/src/web/background/Leagues.ts`.

## Base Endpoints (`www.pathofexile.com`)

| Purpose | Method & Path | Notes |
|---|---|---|
| Leagues list | `GET /api/trade2/data/leagues` | Returns `{ result: [{ id, realm, text }] }`; filter by `realm === 'poe2'` |
| Item search | `POST /api/trade2/search/poe2/{league}` | Returns `{ id, result: string[], total }` |
| Fetch listings | `GET /api/trade2/fetch/{ids}?query={queryId}&realm=poe2` | Up to 10 IDs per request; `realm=poe2` required |
| Bulk exchange | `POST /api/trade2/exchange/poe2/{league}` | Currency / stackable bulk exchange |
| Web search URL | `https://www.pathofexile.com/trade2/search/poe2/{league}/{queryId}` | External "Trade" button |
| Web exchange URL | `https://www.pathofexile.com/trade2/exchange/poe2/{league}?q={json}` | External bulk exchange link |

## Filter Groups (Complete PoE 2 Schema)

| Group | PoE 1 equivalent | Exact PoE 2 filter IDs |
|---|---|---|
| `type_filters` | `type_filters` | `category.option`, `rarity.option`, `ilvl`, `quality` |
| `equipment_filters` | `armour_filters` + `weapon_filters` (unified) | `ar`, `ev`, `es`, `block`, `aps`, `crit`, `dps`, `pdps`, `edps`, `rune_sockets` (Augment Slots), `spirit`, `reload_time` |
| `req_filters` | `req_filters` | `dex`, `int`, `lvl`, `str` |
| `map_filters` | `map_filters` | `map_tier`, `map_revives`, `map_packsize`, `map_magic_monsters`, `map_rare_monsters`, `map_bonus`, `map_iir`, `ultimatum_hint` (`"Victorious" \| "Cowardly" \| "Deadly"`). **Do NOT send `map_blighted` / `map_uberblighted`.** |
| `misc_filters` | `misc_filters` | `alternate_art`, `area_level`, `corrupted`, `gem_level`, `gem_sockets`, `identified`, `mirrored`, `sanctified`, `sanctum_gold`, `unidentified_tier`, `veiled`, `fractured_item` |
| `trade_filters` | `trade_filters` | `collapse`, `indexed`, `price` (**do NOT send `price.option: 'chaos_divine'`**; omit `price.option` for relative pricing) |

## Item Categories (`CATEGORY_TO_TRADE_ID`)

PoE 2 adds the following trade category IDs mapped in `renderer/src/web/price-check/trade/pathofexile-trade.ts`:

- Weapons: `weapon.crossbow`, `weapon.warstaff` (Quarterstaff), `weapon.spear`, `weapon.flail`
- Off-hand / Armour: `armour.focus`, `armour.buckler`
- Endgame / Currency: `map.waystone`, `map.tablet`, `currency.rune`, `currency.omen`, `currency.soulcore`

## Rate Limits

- Uses the same `X-Rate-Limit-Ip`, `X-Rate-Limit-Ip-State`, `X-Rate-Limit-Account`, and `X-Rate-Limit-Account-State` sliding-window headers as PoE 1, handled by [RateLimiter](../objects/price-check/rate-limiter.md).

## Where the code uses this

- [Game adapters](../objects/config-data/game-adapters.md) (`renderer/src/games/poe2.ts`)
- [Trade query](../objects/price-check/trade-query.md) (`renderer/src/web/price-check/trade/pathofexile-trade.ts`)
- [Bulk exchange](../objects/price-check/bulk-exchange.md) (`renderer/src/web/price-check/trade/pathofexile-bulk.ts`)
- [Leagues](../objects/config-data/leagues.md) (`renderer/src/web/background/Leagues.ts`)
