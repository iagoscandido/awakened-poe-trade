---
type: process
status: verified
description: hotkey copies item, parses it, builds filters, and queries trade
verified: 2026-12-19 @ d228e00
consumes:
  - ../objects/ipc/shortcut-action.md
  - ../objects/host/host-clipboard.md
  - ../objects/config-data/game-data.md
  - ../objects/config-data/leagues.md
produces:
  - ../objects/parser/parsed-item.md
  - ../objects/price-check/presets.md
---

# price-check

End-to-end movement from a global hotkey press over an in-game item to live trade listings and price trends in the overlay.

## Input -> Movement -> Output

A player presses the price-check hotkey while hovering an item in Path of Exile. The main process copies the item text and sends `MAIN->CLIENT::item-text` to the renderer, which parses it into a `ParsedItem`, builds filter presets, and queries the official trade/bulk APIs and poe.ninja. The overlay displays interactive filters, listings, and price trends in `PriceCheckWindow.vue`.

## Why this shape

Global key capture and clipboard polling require OS access in `main/`, while parsing, filter presets, and rate-limited trade queries live in the Vue renderer so UI changes do not require host restarts.

## Steps

1. `Shortcuts` catches the `copy-item` hotkey (`ipc/types.ts:17-19`) and reads clipboard text via `HostClipboard` (`main/src/shortcuts/HostClipboard.ts:13`).
2. `Server` emits `MAIN->CLIENT::item-text` with `target: 'price-check'`, clipboard text, and cursor position (`ipc/types.ts:144-151`).
3. `PriceCheckWindow.vue` receives the event and calls `parseClipboard` (`renderer/src/parser/Parser.ts`, orchestrating `renderer/src/parser/sections/`) to produce a `ParsedItem`.
4. `CheckedItem.vue` builds filter tabs via `createPresets` (`renderer/src/web/price-check/filters/create-presets.ts:14`), which calls `createFilters` (`create-item-filters.ts` + `item-filters/`) and `initUiModFilters` (`create-stat-filters.ts` + `stat-filters/` + `pseudo/`).
5. `TradeListing.vue` (`useTradeListingSearch.ts`) or `TradeBulk.vue` (`useTradeBulkSearch.ts`) queries `trade/create-trade-request.ts` + `trade/trade-client.ts` (re-exported by `pathofexile-trade.ts`) or `pathofexile-bulk.ts` through `RateLimiter`, while `PriceTrend.vue` reads `usePoeninja` (`background/Prices.ts`).

## If you change this

- **Hits:** `ipc/types.ts` (`IpcItemText`), `renderer/src/parser/Parser.ts`, `renderer/src/web/price-check/filters/`, `renderer/src/web/price-check/trade/`.
- **Does not hit:** `main/src/vision/HeistGemFinder.ts` or `main/src/host-files/GameLogWatcher.ts`.

## Surfaces

| Surface | Role |
|---|---|
| `main/src/shortcuts/Shortcuts.ts` | captures hotkey and clipboard |
| `renderer/src/web/price-check/PriceCheckWindow.vue` | orchestrates parse, filters, and trade UI |

## See

- Objects: [Shortcuts](../objects/host/shortcuts.md), [IpcEvent](../objects/ipc/ipc-event.md), [Parser](../objects/parser/parser.md), [Filter presets](../objects/price-check/presets.md), [Trade query](../objects/price-check/trade-query.md)
- Source: `renderer/src/web/price-check/PriceCheckWindow.vue`
