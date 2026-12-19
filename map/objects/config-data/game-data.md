---
type: object
cluster: config-data
universe: live
status: verified
entity: renderer/src/assets/data/index.ts
description: loads items/stats ndjson per language
verified: 2026-12-17 @ 038ff62
---

# Game data

Runtime loader and lookup indexes (`ITEM_BY_TRANSLATED`, `ITEM_BY_REF`, `STAT_BY_MATCH_STR_V2`, `STAT_BY_REF_V2`, `CLIENT_STRINGS`) populated from `renderer/public/data/<lang>/` NDJSON and JS files.

## Why this shape

Path of Exile item bases, stat translations, and client regexes are large and language-specific. Loading them lazily per language (`init`, `loadForLang`) into indexed maps keeps parser lookups O(1) without bundling megabytes of data into the JS build.

## Shape

- Exported globals: `ITEM_DROP`, `CLIENT_STRINGS`, `CLIENT_STRINGS_REF`, `APP_PATRONS` (`renderer/src/assets/data/index.ts:6-9`).
- Lookup functions: `ITEM_BY_TRANSLATED` (`:11`), `ITEM_BY_REF` (`:12`), `ITEMS_ITERATOR` (`:13`), `STAT_BY_MATCH_STR` (`:18`), `STAT_BY_MATCH_STR_V2` (`:19`), `STAT_BY_REF_V2` (`:20`), `STATS_ITERATOR` (`:21`), `pseudoStatByRef` (`:172`), `stat` (`:187`).
- Loaders: `init(lang)` (`:192`), `loadForLang(lang)` (`:219`).

Citations: `renderer/src/assets/data/index.ts:4-21`, `renderer/src/assets/data/index.ts:172-219`

## Connected to

- **owns:** `renderer/src/assets/data/interfaces.ts`, `renderer/public/data/<lang>/{items.ndjson,stats.ndjson,client_strings.js}`
- **owned-by:** none
- **joins:** [Parser](../parser/parser.md), [Stat translations](../parser/stat-translations.md), [Advanced mod description](../parser/advanced-mod-desc.md), [Pseudo stats](../price-check/pseudo-stats.md), `renderer/src/games/` (`IGameAdapter` isolates PoE 1 / PoE 2 data paths, parser, filter, tier, and pricing hooks)
- **looks-like-but-is-not:** [i18n](i18n.md) (`app_i18n.json` is UI text, not game item/stat data)

## If you change this

- **Hits:** `renderer/src/parser/`, `renderer/src/web/price-check/filters/`, `renderer/src/web/item-search/`.
- **Does not hit:** `main/src/` or `crowdin.yml`.

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/main.ts` / `Config.ts` | calls `init` / `loadForLang` |
| `renderer/src/parser/`, `price-check/` | reads lookup maps |

## See

- Source: `renderer/src/assets/data/index.ts`
