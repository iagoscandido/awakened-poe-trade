import { describe, it, expect, vi } from 'vitest'
import { ItemCategory, ItemInfluence, ItemRarity } from '@/parser'
import { ModifierType } from '@/parser/modifiers'
import { poe1Adapter, poe2Adapter } from '@/games'
import { FilterTag, type FilterOrGroup, type ItemFilters } from '../filters/interfaces'
import { createTradeRequest } from './create-trade-request'
import { mapFetchResultToPricing } from './trade-client'

vi.mock('@/web/Config', () => ({
  AppConfig: () => ({ game: 'poe1', language: 'en', useIntlSite: false }),
  poeWebApi: () => 'www.pathofexile.com'
}))

vi.mock('@/assets/data', () => ({
  stat: (text: string) => text,
  STAT_BY_REF_V2: (ref: string) => ({
    ref,
    trade: { ids: { [ModifierType.Veiled]: [`veiled.${ref}`] } }
  }),
  pseudoStatByRef: (ref: string) => ({
    ref,
    trade: { ids: { [ModifierType.Pseudo]: [`pseudo.${ref}`] } }
  })
}))

/**
 * Builds a minimal `ItemFilters` fixture for `createTradeRequest` characterization tests.
 * @param overrides - Partial fields to override on the fixture.
 * @returns Typed item filter fixture.
 */
function makeItemFilters (overrides: Partial<ItemFilters> = {}): ItemFilters {
  return {
    searchExact: {
      name: 'Starforge',
      baseType: 'Infernal Sword',
      category: ItemCategory.TwoHandedSword
    },
    rarity: { value: ItemRarity.Unique, disabled: false },
    trade: {
      offline: false,
      merchantOnly: false,
      onlineInLeague: false,
      collapseListings: 'api',
      collapseMerchant: false,
      currency: 'chaos_divine',
      league: 'Standard',
      listed: null
    },
    ...overrides
  } as unknown as ItemFilters
}

describe('createTradeRequest', () => {
  it('routes PoE 1 filters into armour_filters, weapon_filters, misc_filters, and supports split/blighted', () => {
    const filters = makeItemFilters({
      split: { disabled: true },
      quality: { value: 20, disabled: false },
      itemLevel: { value: 84, max: 86, disabled: false },
      areaLevel: { value: 83, disabled: false },
      mapBlighted: { value: 'Blighted' },
      influences: [{ value: ItemInfluence.Shaper, disabled: false }]
    } as Partial<ItemFilters>)

    const stats: FilterOrGroup[] = [
      {
        tradeId: ['item.armour'],
        statRef: 'Armour',
        text: 'Armour',
        tag: FilterTag.Property,
        sources: [],
        disabled: false,
        roll: { value: 500, min: 450, max: 550, default: { min: 450, max: 550 }, dp: false, isNegated: false, tradeInvert: false }
      },
      {
        tradeId: ['item.physical_dps'],
        statRef: 'Physical DPS',
        text: 'Physical DPS',
        tag: FilterTag.Property,
        sources: [],
        disabled: false,
        roll: { value: 600, min: 550, max: undefined, default: { min: 550, max: 650 }, dp: false, isNegated: false, tradeInvert: false }
      },
      {
        tradeId: ['explicit.life'],
        statRef: '+# to maximum Life',
        text: '+# to maximum Life',
        tag: FilterTag.Explicit,
        sources: [],
        disabled: false,
        not: true
      }
    ]

    const req = createTradeRequest(filters, stats, poe1Adapter)

    expect(req.query.status).toEqual({ option: 'available' })
    expect(req.query.name).toBe('Starforge')
    expect(req.query.type).toBe('Infernal Sword')
    expect(req.query.filters.trade_filters?.filters.price).toEqual({ option: 'chaos_divine' })
    expect(req.query.filters.trade_filters?.filters.collapse).toEqual({ option: 'true' })
    expect(req.query.filters.misc_filters?.filters.split).toEqual({ option: 'false' })
    expect(req.query.filters.misc_filters?.filters.quality).toEqual({ min: 20 })
    expect(req.query.filters.misc_filters?.filters.ilvl).toEqual({ min: 84, max: 86 })
    expect(req.query.filters.map_filters?.filters.area_level).toEqual({ min: 83 })
    expect(req.query.filters.map_filters?.filters.map_blighted).toEqual({ option: 'true' })
    expect(req.query.filters.armour_filters?.filters.ar).toEqual({ min: 450, max: 550 })
    expect(req.query.filters.weapon_filters?.filters.pdps).toEqual({ min: 550, max: undefined })
    expect(req.query.stats).toContainEqual({
      type: 'not',
      filters: [{ id: 'explicit.life', value: { min: undefined, max: undefined, option: undefined }, disabled: false }]
    })
    expect(req.query.stats[0].filters).toContainEqual({
      id: 'pseudo.Has Shaper Influence',
      value: { min: undefined, max: undefined, option: undefined },
      disabled: false
    })
  })

  it('routes PoE 2 filters into equipment_filters/type_filters/misc_filters and suppresses chaos_divine and split', () => {
    const filters = makeItemFilters({
      searchExact: {
        baseType: 'Waystone',
        category: ItemCategory.Waystone
      },
      split: { disabled: true },
      quality: { value: 20, disabled: false },
      areaLevel: { value: 79, disabled: false },
      mapBlighted: { value: 'Blighted' }
    } as Partial<ItemFilters>)

    const stats: FilterOrGroup[] = [
      {
        tradeId: ['item.spirit'],
        statRef: 'Spirit',
        text: 'Spirit',
        tag: FilterTag.Property,
        sources: [],
        disabled: false,
        roll: { value: 50, min: 45, max: 55, default: { min: 45, max: 55 }, dp: false, isNegated: false, tradeInvert: false }
      },
      {
        tradeId: ['item.total_dps'],
        statRef: 'Total DPS',
        text: 'Total DPS',
        tag: FilterTag.Property,
        sources: [],
        disabled: false,
        roll: { value: 300, min: 280, max: undefined, default: { min: 280, max: 320 }, dp: false, isNegated: false, tradeInvert: false }
      }
    ]

    const req = createTradeRequest(filters, stats, poe2Adapter) as unknown as {
      query: {
        filters: Record<string, { filters: Record<string, unknown> }>
      }
    }

    expect(req.query.filters.trade_filters?.filters.price).toBeUndefined()
    expect(req.query.filters.misc_filters?.filters.split).toBeUndefined()
    expect(req.query.filters.map_filters?.filters.map_blighted).toBeUndefined()
    expect(req.query.filters.type_filters?.filters.category).toEqual({ option: 'map.waystone' })
    expect(req.query.filters.type_filters?.filters.quality).toEqual({ min: 20 })
    expect(req.query.filters.misc_filters?.filters.area_level).toEqual({ min: 79 })
    expect(req.query.filters.equipment_filters?.filters.spirit).toEqual({ min: 45, max: 55 })
    expect(req.query.filters.equipment_filters?.filters.dps).toEqual({ min: 280, max: undefined })
  })
})

describe('mapFetchResultToPricing', () => {
  it('maps listing metadata, account status, and stored experience cleanly', () => {
    const row = mapFetchResultToPricing({
      id: 'res-1',
      item: {
        ilvl: 85,
        stackSize: 10,
        corrupted: true,
        note: '~price 10 chaos',
        properties: [
          { type: 6, values: [['+20%', 1]] },
          { type: 5, values: [['21', 1]] },
          { type: 31, values: [['12,345,678', 0]] }
        ]
      },
      listing: {
        indexed: '2026-12-19T00:00:00Z',
        price: { amount: 10, currency: 'chaos', type: '~price' },
        account: {
          name: 'my-acc',
          lastCharacterName: 'Hero',
          online: { status: 'afk' }
        }
      }
    }, 'my-acc')

    expect(row).toMatchObject({
      id: 'res-1',
      itemLevel: '85',
      stackSize: 10,
      corrupted: true,
      quality: '+20%',
      level: '21',
      storedExperience: '12',
      priceAmount: 10,
      priceCurrency: 'chaos',
      hasNote: true,
      hasFee: false,
      isMine: true,
      ign: 'Hero',
      accountName: 'my-acc',
      accountStatus: 'afk'
    })
  })
})
