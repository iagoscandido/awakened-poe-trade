import type { PricingResult } from './pathofexile-trade'

/**
 * Listing row augmented with duplicate listing count for collapsed display.
 */
export interface IGroupedPricingResult extends PricingResult {
  listedTimes: number
}

/**
 * Collapses consecutive or identically priced listings from the same seller account,
 * keeping merchant listings separated unless `collapseMerchant` is enabled.
 * @param results - Raw normalized listing rows from the Trade API.
 * @param collapseMerchant - Whether merchant (fee-bearing) listings should be grouped.
 * @returns Grouped listing rows.
 */
export function groupListingResults (
  results: readonly PricingResult[],
  collapseMerchant: boolean
): IGroupedPricingResult[] {
  const out: IGroupedPricingResult[] = []
  for (const result of results) {
    if (result == null) break
    if (out.length === 0 || (result.hasFee && !collapseMerchant)) {
      out.push({ listedTimes: 1, ...result })
      continue
    }
    const existingRes = out.find((added, idx) =>
      (
        added.accountName === result.accountName &&
        added.priceCurrency === result.priceCurrency &&
        added.priceAmount === result.priceAmount
      ) ||
      (
        added.accountName === result.accountName &&
        (out.length - idx) <= 2 // last or prev
      )
    )
    if (existingRes) {
      if (existingRes.stackSize) {
        existingRes.stackSize += result.stackSize!
      } else {
        existingRes.listedTimes += 1
      }
    } else {
      out.push({ listedTimes: 1, ...result })
    }
  }
  return out
}
