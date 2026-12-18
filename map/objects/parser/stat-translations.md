---
type: object
cluster: parser
universe: live
status: verified
entity: renderer/src/parser/stat-translations.ts
description: matches mod lines to stats.ndjson entries
verified: 2026-12-17 @ 038ff62
---

# Stat translations

The matcher (`tryParseTranslation`, `linesToStatStrings`) that strips reminder text, replaces numeric rolls with `#` placeholders, and looks up localized mod lines in `STAT_BY_MATCH_STR_V2`.

## Why this shape

PoE mod lines can span multiple lines, contain parenthesized reminder text, and mix literal numbers with variable rolls (e.g. `+10(8-12) to Life`). Generating candidate placeholder combinations (`PLACEHOLDER_MAP`) lets one table lookup match both fixed-value and ranged stats across all supported game languages.

## Shape

- `ParsedStat`: `{ stat: Stat, translation: StatMatcher, roll? }` (`renderer/src/parser/stat-translations.ts:12-23`).
- `linesToStatStrings(lines)`: generator yielding single- and multi-line candidates while skipping parenthesized reminder blocks (`:30-65`).
- `_statPlaceholderGenerator(stat)`: extracts numeric values and `(min-max)` bounds using `PLACEHOLDER_MAP` (`:67-120`).
- `tryParseTranslation`: resolves a candidate string into a `ParsedStat` (`:136`).
- `getRollOrMinmaxAvg` (`:225`) and `_resolveTranslation` (`:263`).

Citations: `renderer/src/parser/stat-translations.ts:12-120`, `renderer/src/parser/stat-translations.ts:136`, `renderer/src/parser/stat-translations.ts:225`, `renderer/src/parser/stat-translations.ts:263`

## Connected to

- **owns:** `ParsedStat`
- **owned-by:** [Parser](parser.md)
- **joins:** [Game data](../config-data/game-data.md) (`STAT_BY_MATCH_STR_V2`, `CLIENT_STRINGS`), [Modifiers](modifiers.md)
- **looks-like-but-is-not:** [i18n](../config-data/i18n.md) (`i18n` translates app UI strings, not PoE item mod lines)

## If you change this

- **Hits:** `renderer/src/parser/Parser.ts`, `renderer/src/parser/modifiers.ts`, `renderer/src/parser/advanced-mod-desc.ts`.
- **Does not hit:** `renderer/public/data/*/app_i18n.json` (UI translations).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/parser/Parser.ts` | reads (calls `linesToStatStrings`, `tryParseTranslation`) |

## See

- Source: `renderer/src/parser/stat-translations.ts`
