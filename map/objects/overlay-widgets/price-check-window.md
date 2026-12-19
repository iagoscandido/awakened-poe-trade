---
type: object
cluster: overlay-widgets
universe: live
status: verified
entity: renderer/src/web/price-check/PriceCheckWindow.vue
description: the price check widget
verified: 2026-12-19 @ d228e00
---

# PriceCheckWindow

The main price-check widget (`PriceCheckWindow.vue`) that listens for `MAIN->CLIENT::item-text` (`target: 'price-check'`), runs `parseClipboard`, and hosts `CheckedItem.vue` with filters, trends, and trade listings.

## Why this shape

Price checking is an exclusive overlay widget positioned near the cursor; `PriceCheckWindow.vue` owns the IPC subscription, window placement, and error/loading states while delegating filter and trade UI to `CheckedItem.vue`.

## Shape

- Single-file Vue component (`renderer/src/web/price-check/PriceCheckWindow.vue`), registered in `widget-registry.ts:31`.
- Extracted composables and pure helpers:
  - `renderer/src/web/price-check/useBuiltinBrowser.ts`
  - `renderer/src/web/price-check/checked-item-rules.ts` (`shouldAutoSearch`, `shouldShowPredictedPrice`)
  - `renderer/src/web/price-check/trends/trend-delta.ts` (`deltaFromGraph`)
  - `renderer/src/web/price-check/trade/listing-grouping.ts` (`groupListingResults`)
  - `renderer/src/web/price-check/trade/useTradeListingSearch.ts`
  - `renderer/src/web/price-check/trade/market-ratio.ts` (`computeMarketRatios`, `mergeWithMarketRatio`)
  - `renderer/src/web/price-check/trade/useTradeBulkSearch.ts`

Citations: `renderer/src/web/price-check/PriceCheckWindow.vue`, `renderer/src/web/overlay/widget-registry.ts:31`

## Connected to

- **owns:** `CheckedItem.vue`, [Filter presets](../price-check/presets.md)
- **owned-by:** [Widget registry](widget-registry.md)
- **joins:** [Parser](../parser/parser.md), [Trade query](../price-check/trade-query.md), [Bulk exchange](../price-check/bulk-exchange.md), [poe.ninja prices](../price-check/poe-ninja-prices.md), [Price prediction](../price-check/price-prediction.md), [IpcEvent](../ipc/ipc-event.md) (`MAIN->CLIENT::item-text`)
- **looks-like-but-is-not:** [Item check](item-check.md) (wiki / map-mod / item-info widget, not trade pricing)

## If you change this

- **Hits:** `renderer/src/web/price-check/CheckedItem.vue`, `settings-price-check.vue`.
- **Does not hit:** `main/src/shortcuts/Shortcuts.ts` (unless target name changes).

## Surfaces

| Surface | Role |
|---|---|
| `renderer/src/web/overlay/widget-registry.ts` | registers widget |

## See

- Source: `renderer/src/web/price-check/PriceCheckWindow.vue`
