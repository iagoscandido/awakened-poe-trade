---
type: object
cluster: parser
universe: live
status: verified
entity: renderer/src/parser/advanced-mod-desc.ts
description: parses Ctrl+Alt+C tier and roll info
verified: 2026-12-19 @ d228e00
---

# Advanced mod description

Parses the `{ Prefix Modifier "..." (Tier: N) ... }` header lines produced by PoE's `Ctrl+Alt+C` advanced copy, extracting modifier type, generation, tier/rank, tags, and quality/catalyst roll scaling.

## Why this shape

Standard `Ctrl+C` item text omits prefix/suffix split, tiers, and hybrid mod boundaries. Parsing `Ctrl+Alt+C` headers lets the parser separate hybrid mods into `ParsedModifier` groups and apply `rollIncr` scaling accurately.

## Shape

- `ParsedModifier` (`{ info: ModifierInfo, stats: ParsedStat[] }`) and `ModifierInfo` (`type`, `generation`, `mechanic`, `name`, `tier`, `rank`, `tags`, `rollIncr`) (`renderer/src/parser/advanced-mod-desc.ts:9-23`).
- `parseModInfoLine(line, adapter?)`: parses eldritch and standard `{ ... }` header lines using `CLIENT_STRINGS` and `IGameAdapter.resolveModHeaderType` (`renderer/src/parser/advanced-mod-desc.ts:28-128`).
- `isModInfoLine` (`:122`), `groupLinesByMod` (`:131`), `parseModType` (`:148`), `applyIncr` (`:180`), `incrRoll` (`:201`).

Citations: `renderer/src/parser/advanced-mod-desc.ts:5-120`, `renderer/src/parser/advanced-mod-desc.ts:122`, `renderer/src/parser/advanced-mod-desc.ts:131`, `renderer/src/parser/advanced-mod-desc.ts:148`, `renderer/src/parser/advanced-mod-desc.ts:180`

## Connected to

- **owns:** `ParsedModifier`, `ModifierInfo`
- **owned-by:** [ParsedItem](parsed-item.md) (`newMods`)
- **joins:** [Parser](parser.md), [Modifiers](modifiers.md) (`applyIncr`), [Game data](../config-data/game-data.md) (`CLIENT_STRINGS`)
- **looks-like-but-is-not:** [Stat translations](stat-translations.md) (which parses the stat text lines underneath the `{ ... }` header)

## If you change this

- **Hits:** `renderer/src/parser/Parser.ts` and `renderer/src/parser/modifiers.ts` (`applyIncr`).
- **Does not hit:** `main/src/shortcuts/HostClipboard.ts` (which sends `Ctrl+Alt+C` / `Ctrl+C` but does not parse the result).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/parser/Parser.ts` | calls `groupLinesByMod`, `parseModInfoLine`, `parseModType` |
| `renderer/src/parser/modifiers.ts` | calls `applyIncr` |

## See

- Source: `renderer/src/parser/advanced-mod-desc.ts`
