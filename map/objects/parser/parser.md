---
type: object
cluster: parser
universe: live
status: verified
entity: renderer/src/parser/Parser.ts
description: turns copied item text into ParsedItem
verified: 2026-12-17 @ 038ff62
---

# Parser

The section-based clipboard parser (`parseClipboard`) that splits raw PoE item text on `--------` dividers and runs an ordered list of section and virtual parsers to build a `ParsedItem`.

## Why this shape

PoE item tooltips vary widely by item class and league mechanic, and sections can appear or omit depending on item state. Running an ordered pipeline where each section is consumed at most once (`SECTION_PARSED` / `SECTION_SKIPPED` / `PARSER_SKIPPED`) isolates each mechanic's parsing logic while preserving dependency order (e.g., `findInDatabase` before `parseModifiers`).

## Shape

- `Parser.ts` is the pipeline orchestrator (`parsers`, `parseGameProps`, `parseClipboard(clipboard, adapter?)`, `makeIdentifiedUnique`).
- Domain section parsers live under `renderer/src/parser/sections/`:
  - `types.ts` (`IParserState`, `SectionParseResult`, `ParserFn`, `VirtualParserFn`, `VALUE_AUGMENTED`)
  - `header.ts` (`itemTextToSections`, `markupConditionParser`, `parseNamePlate`, `normalizeName`, `parseSuperior`, `parseFoulborn`, `parseVestigial`, `parseSynthesised`, `parseCategoryByHelpText`)
  - `database-lookup.ts` (`findInDatabase`, `pickCorrectVariant`)
  - `common-props.ts` (`parseInfluence`, `parseCorrupted`, `parseFoil`, `parseUnidentified`, `parseItemLevel`, `parseTalismanTier`, `parseStackSize`, `parseSockets`, `parseQualityNested`, `parseMemoryStrandsNested`, `parseMirrored`, `parseSplit`, `parseEldritchItem`, `parseFractured`)
  - `equipment.ts` (`parseArmour`, `parseWeapon` via `IGameAdapter.parseElementalDamageLine`, `parseAccessory`, `parseFlask`, `parseTincture`)
  - `gems.ts` (`parseVaalGem`, `parseGem`, `parseImbuedGem`, `parseFacetorsLens`)
  - `maps-areas.ts` (`parseMapTier`, `parseAreaPropNested`, `parseMap`, `parseAreaLevelNested`, `parseAreaLevel`, `parseChart`, `parseLogbookArea`)
  - `league-mechanics.ts` (`parseViscera`, `parseMercenary`, `parseMercenaryGems`, `parseSentinelCharge`, `parseScryingOrb`, `parseHeistContract`, `parseHeistBlueprint`, `parseAtzoatlRooms`, `parseMirroredTablet`, `parseFilledCoffin`)
  - `modifiers-section.ts` (`parseStatsFromMod`, `parseModifiers`, `augmentModifiers`, `transformToLegacyModifiers`)
  - `derived-values.ts` (`calcBasePercentile`, `calcDisenchantDust`)

Citations: `renderer/src/parser/Parser.ts`, `renderer/src/parser/sections/`

## Connected to

- **owns:** none
- **owned-by:** none
- **joins:** [ParsedItem](parsed-item.md) (output), [Stat translations](stat-translations.md), [Advanced mod description](advanced-mod-desc.md), [Modifiers](modifiers.md), [Game data](../config-data/game-data.md)
- **looks-like-but-is-not:** [Stat translations](stat-translations.md) (only matches individual mod lines, not full item sections)

## If you change this

- **Hits:** `renderer/src/parser/ParsedItem.ts` (if new fields are populated) and downstream filter builders (`create-item-filters.ts`, `create-stat-filters.ts`).
- **Does not hit:** `main/src/shortcuts/HostClipboard.ts` (clipboard capture is independent of parsing).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/price-check/PriceCheckWindow.vue`, `item-check/` | reads (calls `parseClipboard`) |

## See

- Source: `renderer/src/parser/Parser.ts`
