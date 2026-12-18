---
type: object
cluster: parser
universe: live
status: verified
entity: renderer/src/parser/ParsedItem.ts
description: the parsed item model every feature reads
verified: 2026-12-17 @ 038ff62
---

# ParsedItem

The normalized data structure (`ParsedItem`) produced from raw PoE clipboard text and consumed by price-check filters, item-check, map-check, and trade queries.

## Why this shape

Every downstream feature (filters, pseudo-stats, poe.ninja trends, map mod checks) needs structured item properties and resolved `BaseType` / `StatCalculated` entries without re-parsing localized clipboard text.

## Shape

- `ParsedItem` interface: rarity, itemLevel, armour/weapon stats, map/heist/logbook/gem/mercenary fields, flags (`isUnidentified`, `isCorrupted`, `isMirrored`, `isSplit`, `isSynthesised`, `isFractured`, `isVeiled`, `isFoil`, `isFoulborn`, `isVestigial`), `influences`, `statsByType: StatCalculated[]`, `newMods: ParsedModifier[]`, `unknownModifiers`, `category`, `info: BaseType`, `rawText` (`renderer/src/parser/ParsedItem.ts:23-101`).
- Enums: `ItemRarity` (`:7-12`), `ItemInfluence` (`:14-21`), `IncursionRoom` (`:104-107`).
- Helper: `createVirtualItem` builds a minimal `ParsedItem` with `rawText: 'VIRTUAL_ITEM'` (`:109-121`).

Citations: `renderer/src/parser/ParsedItem.ts:7-121`

## Connected to

- **owns:** [Modifiers](modifiers.md) (`StatCalculated`), [Advanced mod description](advanced-mod-desc.md) (`ParsedModifier`), [Stat translations](stat-translations.md) (`ParsedStat`)
- **owned-by:** none (core domain model)
- **joins:** [Parser](parser.md) (producer), [Item filters](../price-check/item-filters.md), [Stat filters](../price-check/stat-filters.md), [Pseudo stats](../price-check/pseudo-stats.md), [Item check](../overlay-widgets/item-check.md), [Map check](../overlay-widgets/map-check.md)
- **looks-like-but-is-not:** `BaseType` in `renderer/src/assets/data/interfaces.ts` (static database entry attached as `item.info`)

## If you change this

- **Hits:** `renderer/src/parser/Parser.ts`, `renderer/src/web/price-check/filters/create-item-filters.ts`, `create-stat-filters.ts`, `renderer/src/web/price-check/trade/pathofexile-trade.ts`.
- **Does not hit:** `main/src/` or `ipc/types.ts` (main only forwards raw clipboard text).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/parser/Parser.ts` | writes |
| `renderer/src/web/price-check/`, `item-check/`, `map-check/` | reads |

## See

- Source: `renderer/src/parser/ParsedItem.ts`
