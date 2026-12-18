---
type: object
cluster: price-check
universe: live
status: verified
entity: renderer/src/web/price-check/price-prediction/poeprices.ts
description: poeprices.info rare item estimate
verified: 2026-12-17 @ 038ff62
---

# Price prediction

Optional client (`requestPoeprices`, `getExternalLink`, `sendFeedback`) for poeprices.info that sends raw rare item text for ML price estimation and submits user accuracy feedback.

## Why this shape

Rare items with many affixes are hard to price automatically via exact stat filters; poeprices.info provides an external ML estimate as an opt-in companion panel (`PricePrediction.vue`).

## Shape

- `RareItemPrice` (`renderer/src/web/price-check/price-prediction/poeprices.ts:20`).
- `requestPoeprices(item)` (`:31`), `getExternalLink(item)` (`:80`), `sendFeedback(...)` (`:90`).

Citations: `renderer/src/web/price-check/price-prediction/poeprices.ts:20-31`, `renderer/src/web/price-check/price-prediction/poeprices.ts:80-90`

## Connected to

- **owns:** `RareItemPrice`
- **owned-by:** `renderer/src/web/price-check/price-prediction/PricePrediction.vue`
- **joins:** [ParsedItem](../parser/parsed-item.md), [Leagues](../config-data/leagues.md), `main/src/proxy.ts`
- **looks-like-but-is-not:** [poe.ninja prices](poe-ninja-prices.md) (fixed-base item/currency trends, not rare item ML estimates)

## If you change this

- **Hits:** `renderer/src/web/price-check/price-prediction/PricePrediction.vue`, `FeedbackOption.vue`.
- **Does not hit:** `renderer/src/web/price-check/trade/`.

## Surfaces

| Surface | Role |
|---|---|
| `PricePrediction.vue` | calls `requestPoeprices`, `sendFeedback` |

## See

- Source: `renderer/src/web/price-check/price-prediction/poeprices.ts`
