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

- `parsers`: ordered array of `ParserFn` and `{ virtual: VirtualParserFn }` steps (`renderer/src/parser/Parser.ts:32-92`).
- `parseClipboard(clipboard)`: returns `Result<ParsedItem, string>` via `neverthrow` (`:96-130`).
- `makeIdentifiedUnique(uniqueInfo, unidentified)`: resolves an unidentified unique into a new `ParsedItem` (`:226`).

Citations: `renderer/src/parser/Parser.ts:18-130`, `renderer/src/parser/Parser.ts:226`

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
