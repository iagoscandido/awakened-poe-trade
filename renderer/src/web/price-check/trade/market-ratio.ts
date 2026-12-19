import type { PricingResult } from './pathofexile-bulk'

/**
 * Synthetic row representing the `poe.ninja` market ratio inserted into bulk listings.
 */
export interface IMarketRatio extends Pick<PricingResult, 'exchangeAmount' | 'itemAmount'> {
  id: 'market-ratio'
  marketRatio: true
}

/**
 * Inserts a synthetic `poe.ninja` market ratio row at its sorted position inside bulk results.
 * @param results - Sorted bulk listing rows.
 * @param marketRatio - Market ratio sentinel row.
 * @returns New array containing the merged market ratio row.
 */
export function mergeWithMarketRatio (
  results: readonly PricingResult[],
  marketRatio: IMarketRatio
): Array<PricingResult | IMarketRatio> {
  if (!results.length) return [marketRatio]

  const out: Array<PricingResult | IMarketRatio> = [...results]
  let insertIdx = results.findIndex(result =>
    (result.exchangeAmount / result.itemAmount) >= (marketRatio.exchangeAmount / marketRatio.itemAmount))
  if (insertIdx === -1) {
    insertIdx = results.length
  }
  out.splice(insertIdx, 0, marketRatio)
  return out
}

/**
 * Computes primary-currency and Divine Orb synthetic market ratios from a `poe.ninja` unit price.
 * @param unitPrice - Item price in primary currency units.
 * @param xchgRate - Active Divine Orb exchange rate in primary currency units, if known.
 * @returns Pair of optional ratios for `xchgChaos` (primary) and `xchgStable` (divine).
 */
export function computeMarketRatios (
  unitPrice: number,
  xchgRate: number | undefined
): Record<'xchgChaos' | 'xchgStable', IMarketRatio | undefined> {
  let xchgChaos: IMarketRatio | undefined
  if (unitPrice < ((xchgRate || 9999) * 1.06)) {
    let price: number
    let items: number
    if (unitPrice > 4) {
      price = unitPrice
      items = 1
    } else {
      price = (unitPrice > 1) ? 20 : 10
      items = price / unitPrice
    }
    xchgChaos = { id: 'market-ratio', marketRatio: true, exchangeAmount: price, itemAmount: items }
  }

  let xchgStable: IMarketRatio | undefined
  if (xchgRate !== undefined) {
    let price: number
    let items: number
    if (unitPrice > (xchgRate * 0.94)) {
      price = unitPrice / xchgRate
      items = 1
    } else {
      price = (unitPrice > (xchgRate * 0.2)) ? 2 : 1
      items = price * (xchgRate / unitPrice)
    }
    xchgStable = { id: 'market-ratio', marketRatio: true, exchangeAmount: price, itemAmount: items }
  }

  return { xchgChaos, xchgStable }
}
