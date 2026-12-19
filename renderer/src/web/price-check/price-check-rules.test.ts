import { describe, it, expect, vi } from 'vitest'
import { ItemCategory, ItemRarity, type ParsedItem } from '@/parser'
import { shouldAutoSearch, shouldShowPredictedPrice } from './checked-item-rules'
import { deltaFromGraph } from './trends/trend-delta'
import { groupListingResults } from './trade/listing-grouping'
import { computeMarketRatios, mergeWithMarketRatio } from './trade/market-ratio'
import type { PricingResult as ListingResult } from './trade/pathofexile-trade'
import type { PricingResult as BulkResult } from './trade/pathofexile-bulk'

vi.mock('@/web/Config', () => ({
  AppConfig: () => ({ game: 'poe1', language: 'en', useIntlSite: false }),
  poeWebApi: () => 'www.pathofexile.com'
}))

vi.mock('@/assets/data', () => ({
  stat: (text: string) => text,
  STAT_BY_REF_V2: () => undefined,
  pseudoStatByRef: () => undefined
}))

describe('checked-item-rules', () => {
  it('evaluates shouldAutoSearch respecting smart/locked flags and item rarity', () => {
    const unique = { rarity: ItemRarity.Unique, category: ItemCategory.Ring, info: { refName: 'Test' } } as ParsedItem
    const rare = { rarity: ItemRarity.Rare, category: ItemCategory.Ring, info: { refName: 'Test' } } as ParsedItem

    expect(shouldAutoSearch(unique, 'default', false, { smartInitialSearch: false, lockedInitialSearch: true })).toBe(false)
    expect(shouldAutoSearch(unique, 'default', true, { smartInitialSearch: false, lockedInitialSearch: true })).toBe(true)
    expect(shouldAutoSearch(rare, 'filters.preset_bulk', false, { smartInitialSearch: true, lockedInitialSearch: true })).toBe(true)
    expect(shouldAutoSearch(rare, 'default', false, { smartInitialSearch: true, lockedInitialSearch: true })).toBe(false)
  })

  it('evaluates shouldShowPredictedPrice eligibility', () => {
    const rareRing = { rarity: ItemRarity.Rare, category: ItemCategory.Ring, info: { refName: 'Ruby Ring' }, isUnidentified: false } as ParsedItem
    const rareMap = { rarity: ItemRarity.Rare, category: ItemCategory.Map, info: { refName: 'Strand Map' }, isUnidentified: false } as ParsedItem

    expect(shouldShowPredictedPrice(rareRing, 'default', { enabled: true, language: 'en', leagueIsPopular: true })).toBe(true)
    expect(shouldShowPredictedPrice(rareRing, 'filters.preset_base_item', { enabled: true, language: 'en', leagueIsPopular: true })).toBe(false)
    expect(shouldShowPredictedPrice(rareRing, 'default', { enabled: true, language: 'pt-BR', leagueIsPopular: true })).toBe(false)
    expect(shouldShowPredictedPrice(rareMap, 'default', { enabled: true, language: 'en', leagueIsPopular: true })).toBe(false)
  })
})

describe('trend-delta', () => {
  it('returns null when fewer than two points exist and detects up/down forecasts', () => {
    expect(deltaFromGraph([1, null])).toBeNull()
    expect(deltaFromGraph([1, 2, 3, 4, 5, 6, 7])?.forecast).toBe('up')
    expect(deltaFromGraph([-1, -2, -3, -4, -5, -6, -7])?.forecast).toBe('down')
  })
})

describe('listing-grouping', () => {
  it('groups identical seller listings and keeps merchant listings separate when not collapsing', () => {
    const base: ListingResult = {
      id: '1',
      relativeDate: '1m',
      priceAmount: 10,
      priceCurrency: 'chaos',
      isMine: false,
      hasNote: false,
      hasFee: false,
      accountName: 'sellerA',
      accountStatus: 'online',
      ign: 'HeroA'
    }

    const grouped = groupListingResults([
      { ...base, id: '1' },
      { ...base, id: '2' },
      { ...base, id: '3', hasFee: true }
    ], false)

    expect(grouped).toHaveLength(2)
    expect(grouped[0].listedTimes).toBe(2)
    expect(grouped[1].id).toBe('3')
  })
})

describe('market-ratio', () => {
  it('computes ratios and inserts market ratio row in sorted order', () => {
    const { xchgChaos, xchgStable } = computeMarketRatios(10, 100)
    expect(xchgChaos).toEqual({ id: 'market-ratio', marketRatio: true, exchangeAmount: 10, itemAmount: 1 })
    expect(xchgStable).toEqual({ id: 'market-ratio', marketRatio: true, exchangeAmount: 1, itemAmount: 10 })

    const listings = [
      { id: 'low', exchangeAmount: 5, itemAmount: 1 },
      { id: 'high', exchangeAmount: 15, itemAmount: 1 }
    ] as BulkResult[]
    const merged = mergeWithMarketRatio(listings, xchgChaos!)
    expect(merged.map(r => r.id)).toEqual(['low', 'market-ratio', 'high'])
  })
})
