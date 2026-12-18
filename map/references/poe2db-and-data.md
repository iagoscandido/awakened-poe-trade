# PoE2DB & PoE 2 Game Data Reference

Reference for `https://poe2db.tw/` and the local PoE 2 data pipeline in `renderer/public/data/poe2/en/`.

## External Reference (`poe2db.tw`)

Use `https://poe2db.tw/` to verify PoE 2 item classes, base types, modifier tiers/tags, Waystone tiers, and unique item names when adding parser rules or fixtures:

- Base items & classes: `https://poe2db.tw/us/Items`
- Modifiers & tags: `https://poe2db.tw/us/Modifiers`
- Waystones & Endgame: `https://poe2db.tw/us/Waystones`
- Gems & Spirit: `https://poe2db.tw/us/Gems`

## Local PoE 2 Data Files (`renderer/public/data/poe2/en/`)

Adapted from `Kvan7/Exiled-Exchange-2` (`master`, `renderer/public/data/en/`):

| File | Purpose |
|---|---|
| `items.ndjson` | Base types, uniques, currencies, Waystones (`"name": "Waystone (Tier N)"`, `"craftable": {"category": "Map"}`) |
| `stats.ndjson` | Stat matchers and trade stat IDs (`explicit`, `implicit`, `enchant`, etc.) |
| `client_strings.js` | Localized tooltip regexes and labels |
| `*.index.bin` | Generated automatically by `renderer/src/assets/make-index-files.mjs` during `vite build` / `vite dev` |

## Known PoE 1 vs PoE 2 Differences (Already Handled)

| Area | PoE 1 | PoE 2 | Where handled |
|---|---|---|---|
| Trade API search | `/api/trade/search/{league}` | `/api/trade2/search/poe2/{league}` | `renderer/src/games/poe2.ts` |
| Trade API fetch | `/api/trade/fetch/{ids}?query={q}` | `/api/trade2/fetch/{ids}?query={q}&realm=poe2` | `renderer/src/games/poe2.ts` |
| Trade web URL | `/trade/search/{league}/{id}` | `/trade2/search/poe2/{league}/{id}` | `renderer/src/games/poe2.ts` |
| Leagues API | `/api/leagues?type=main&realm=pc` | `/api/trade2/data/leagues` (`realm === 'poe2'`) | `renderer/src/games/poe2.ts` |
| Default currency filter | `chaos_divine` | Omit `price.option` (relative) | `poe2Adapter.shouldSendCurrencyOption` |
| Blighted map filter | `map_blighted` / `map_uberblighted` | Not supported (omitted) | `poe2Adapter.supportsBlightedMaps` |
| `client_strings.js` | Full PoE 1 key set | Merged over PoE 1 fallback; `MAP_TIER` (RegExp) and `UNIDENTIFIED` (string) preserved | `poe2Adapter.normalizeClientStrings` |
| Waystone names | Map name stripped of `(Tier N)` | `Waystone (Tier N)` kept when present in `items.ndjson` | `parseMapTier` in `Parser.ts` |

## PoE 2 Modifier Headers (`client_strings.js` -> `ModifierType`)

| Header in `{ ... }` | Mapped `ModifierType` | `stats.ndjson` `trade.ids` key |
|---|---|---|
| `Enhancement` / `Enchant Modifier` | `ModifierType.Enchant` | `enchant` |
| `Corruption Enhancement` | `ModifierType.Implicit` | `implicit` |
| `Rune Modifier` | `ModifierType.Rune` | `rune` |
| `Fractured` / `Fractured Modifier` | `ModifierType.Fractured` | `fractured` |
| `Crafted` / `Crafted Modifier` | `ModifierType.Crafted` | `crafted` |
| `Desecrated` / `Desecrated Prefix` / `Desecrated Suffix` | `ModifierType.Desecrated` | `desecrated` |
| `Unique Modifier` / `Vaal Unique Modifier` | `ModifierType.Explicit` | `explicit` |

## See

- [Game data](../objects/config-data/game-data.md)
- [Game adapters](../objects/config-data/game-adapters.md)
- [Parser](../objects/parser/parser.md)
