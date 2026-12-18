# Awakened PoE Trade - system map

A walkable map of the repo for agents about to edit it: one card per noun, a few verbs, and a change-impact index. Cards cite source; they never replace it.

## Names that collide

| Word | Means | Not to be confused with |
|---|---|---|
| Host | the Electron main process (`main/src/`); the renderer calls it `Host` / `MainProcess` (`renderer/src/web/background/IPC.ts`) | the game client |
| OverlayWindow | `main/src/windowing/OverlayWindow.ts`: the transparent Electron window | `renderer/src/web/overlay/OverlayWindow.vue`: the Vue root that lays out widgets inside it |
| Widget | a Vue component registered in `renderer/src/web/overlay/widget-registry.ts` plus its saved config entry | a plain UI component in `renderer/src/web/ui/` |
| Price check | product feature; code lives in `renderer/src/web/price-check/` and its root component is `PriceCheckWindow.vue` | `item-check` (the item info / wiki widget) |
| Stat | a game modifier line matched against `renderer/public/data/<lang>/stats.ndjson` | a trade "filter" built from it |
| Pseudo | trade-site pseudo stats computed in `price-check/filters/pseudo/` | parsed item modifiers |

## Where things live

| Folder | What it holds |
|---|---|
| [CONTEXT.md](CONTEXT.md) | how to walk this map; live / leftover / ghost |
| [objects/](objects/CONTEXT.md) | noun cards, one cluster per folder, each with a generated `_index.md` |
| [processes/](processes/CONTEXT.md) | verb cards: end-to-end movements that actually run |
| [effects/](effects/CONTEXT.md) | change-impact index: which cards to open before a change |
| `references/` | external API & data references ([Trade API v2](references/trade-api-v2.md), [poe.ninja API](references/poe-ninja-api.md), [PoE2DB & PoE 2 Data](references/poe2db-and-data.md)) |
| `_meta/schema.md` | the closed set of card types and fields |
| `_templates/` | blank `object.md` and `process.md` |
| `_tools/` | `index.py` (rebuilds `_index.md`), `links.py` (checks links resolve) |

## Route by task

| If | Go to |
|---|---|
| "what is X" | [objects/CONTEXT.md](objects/CONTEXT.md), then the cluster `_index.md` |
| "how does flow X run" | [processes/_index.md](processes/_index.md) |
| "what does a change to X hit" | [effects/CONTEXT.md](effects/CONTEXT.md), then the card's "If you change this" section |
| "how do Trade API v2, poe.ninja or PoE 2 data work" | [trade-api-v2.md](references/trade-api-v2.md), [poe-ninja-api.md](references/poe-ninja-api.md) or [poe2db-and-data.md](references/poe2db-and-data.md) |
| adding a card | copy `_templates/object.md`, then rerun `index.py` for that cluster |
