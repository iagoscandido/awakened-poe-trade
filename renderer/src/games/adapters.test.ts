import { describe, it, expect, vi } from 'vitest'
import type { TranslationDict } from '@/assets/data/interfaces'
import { ModifierType } from '@/parser/modifiers'
import type { ParsedItem } from '@/parser/ParsedItem'
import { getGameAdapter, poe1Adapter, poe2Adapter } from './index'

/**
 * Converts a partial translation map into a `TranslationDict` for focused unit tests.
 * @param partial - Subset of translation keys used by the test case.
 * @returns Typed dictionary fixture.
 */
function asTranslationDict (partial: Partial<TranslationDict>): TranslationDict {
  return partial as unknown as TranslationDict
}

describe('IGameAdapter registry', () => {
  it('returns poe1Adapter by default and for "poe1"', () => {
    expect(getGameAdapter()).toBe(poe1Adapter)
    expect(getGameAdapter('poe1')).toBe(poe1Adapter)
  })

  it('returns poe2Adapter for "poe2"', () => {
    expect(getGameAdapter('poe2')).toBe(poe2Adapter)
  })
})

describe('poe1Adapter characterization', () => {
  it('exposes PoE 1 metadata, filter groups, and currency defaults', () => {
    expect(poe1Adapter.id).toBe('poe1')
    expect(poe1Adapter.defaultWindowTitle).toBe('Path of Exile')
    expect(poe1Adapter.wikiHost).toBe('www.poewiki.net')
    expect(poe1Adapter.poedbHost).toBe('poedb.tw')
    expect(poe1Adapter.craftOfExileGame).toBe('poe1')
    expect(poe1Adapter.armourFilterGroup).toBe('armour_filters')
    expect(poe1Adapter.weaponFilterGroup).toBe('weapon_filters')
    expect(poe1Adapter.ilvlAndQualityFilterGroup).toBe('misc_filters')
    expect(poe1Adapter.areaLevelFilterGroup).toBe('map_filters')
    expect(poe1Adapter.supportsSplitFilter).toBe(true)
    expect(poe1Adapter.supportsPoe1Influences).toBe(true)
    expect(poe1Adapter.shouldValidateDelayedStats).toBe(true)
    expect(poe1Adapter.supportsBlightedMaps).toBe(true)
    expect(poe1Adapter.defaultTradeCurrency).toBe('chaos_divine')
    expect(poe1Adapter.strikeThroughExalted).toBe(true)
    expect(poe1Adapter.primaryCurrencyId).toBe('chaos')
    expect(poe1Adapter.getCurrencyIcon('chaos')).toBe('/images/chaos.png')
    expect(poe1Adapter.getCurrencyIcon('divine')).toBe('/images/divine.png')
    expect(poe1Adapter.getCurrencyIcon('exalted')).toBe('/images/exa.png')
    expect(poe1Adapter.getCurrencyIcon('unknown')).toBeUndefined()
  })

  it('resolves data paths and preserves loaded client strings', () => {
    expect(poe1Adapter.resolveDataPath('en')).toBe('en')
    expect(poe1Adapter.resolveDataPath('ru')).toBe('ru')
    expect(poe1Adapter.resolveDataPath('pt-BR')).toBe('en')

    const loaded = asTranslationDict({ MAP_TIER: /Loaded/, UNIDENTIFIED: 'Unid' })
    const fallback = asTranslationDict({ MAP_TIER: /Fallback/, UNIDENTIFIED: 'FallbackUnid' })
    expect(poe1Adapter.normalizeClientStrings(loaded, fallback)).toBe(loaded)
  })

  it('builds PoE 1 league URL and filters unsupported leagues', () => {
    expect(poe1Adapter.getLeaguesUrl('https://api.pathofexile.com')).toBe(
      'https://api.pathofexile.com/api/leagues?type=main&realm=pc'
    )

    const parsed = poe1Adapter.parseLeaguesResponse([
      { id: 'Standard', rules: [] },
      { id: 'Hardcore', rules: [] },
      { id: '專家模式', rules: [] },
      { id: 'SSF Settlers', rules: [{ id: 'NoParties' }] },
      { id: 'Ruthless', rules: [{ id: 'HardMode' }] },
      { id: 'Ruthless Event', event: true, rules: [{ id: 'HardMode' }] }
    ])

    expect(parsed).toEqual([
      { id: 'Standard', isPopular: true },
      { id: 'Ruthless Event', isPopular: true }
    ])
  })

  it('builds PoE 1 trade and poe.ninja URLs', () => {
    expect(poe1Adapter.getTradeSearchApiUrl('www.pathofexile.com', 'Standard')).toBe(
      'www.pathofexile.com/api/trade/search/Standard'
    )
    expect(poe1Adapter.getTradeFetchApiUrl('www.pathofexile.com', ['a', 'b'], 'qid')).toBe(
      'www.pathofexile.com/api/trade/fetch/a,b?query=qid'
    )
    expect(poe1Adapter.getTradeSearchWebUrl('www.pathofexile.com', 'Standard', 'qid')).toBe(
      'https://www.pathofexile.com/trade/search/Standard/qid'
    )
    expect(poe1Adapter.getTradeSearchWebUrl('www.pathofexile.com', 'Standard', undefined, '{}')).toBe(
      'https://www.pathofexile.com/trade/search/Standard?q={}'
    )
    expect(poe1Adapter.getTradeExchangeApiUrl('www.pathofexile.com', 'Standard')).toBe(
      'www.pathofexile.com/api/trade/exchange/Standard'
    )
    expect(poe1Adapter.getTradeExchangeWebUrl('www.pathofexile.com', 'Standard', '{}')).toBe(
      'https://www.pathofexile.com/trade/exchange/Standard?q={}'
    )
    expect(poe1Adapter.shouldSendCurrencyOption('chaos_divine')).toBe(true)
    expect(poe1Adapter.getPoeNinjaOverviewUrl('Standard')).toBe(
      'poe.ninja/poe1/api/economy/current/dense/overviews?league=Standard&language=en'
    )
    expect(poe1Adapter.getPoeNinjaExchangeOverviewUrl('Standard', 'Currency')).toBe(
      'poe.ninja/poe1/api/economy/exchange/current/overview?league=Standard&type=Currency'
    )
    expect(poe1Adapter.getPoeNinjaStashOverviewUrl('Standard', 'UniqueWeapon')).toBe(
      'poe.ninja/poe1/api/economy/stash/current/item/overview?league=Standard&type=UniqueWeapon'
    )
    expect(poe1Adapter.getPoeNinjaWebUrl('standard', 'currency', 'divine-orb')).toBe(
      'https://poe.ninja/poe1/economy/standard/currency/divine-orb'
    )
  })

  it('exposes PoE 1 parser, filter, tier, and volume hooks', () => {
    expect(poe1Adapter.shouldHideFixedStats).toBe(true)
    expect(poe1Adapter.shouldHideUniqueBaseImplicits).toBe(true)
    expect(poe1Adapter.showLowModTiers).toBe(false)

    const item = {} as ParsedItem
    poe1Adapter.parseSectionProps(['Waystone Tier: 15', 'Spirit: 60'], item)
    expect(item.waystoneTier).toBeUndefined()
    expect(item.spirit).toBeUndefined()
    expect(poe1Adapter.parseElementalDamageLine('Fire Damage: 10-20 (fire)')).toBeUndefined()
    expect(poe1Adapter.resolveModHeaderType('Rune Modifier')).toBeUndefined()
    expect(poe1Adapter.formatModTierLabel(1, 'prefix')).toBeUndefined()
    expect(poe1Adapter.formatTradeVolume(500, 250)).toBeUndefined()
  })

  it('loads PoE 1 dense ninja prices via injected fetch without network', async () => {
    const blob = '{"type":"Currency","lines":[{"name":"Divine Orb","chaos":150}]}'
    const mockFetch = vi.fn(async () => new Response(blob, { status: 200 })) as typeof fetch

    const entries = await poe1Adapter.loadNinjaPrices!(
      'Standard',
      new AbortController().signal,
      mockFetch
    )

    expect(mockFetch).toHaveBeenCalledWith(
      'poe.ninja/poe1/api/economy/current/dense/overviews?league=Standard&language=en',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    )
    expect(entries).toHaveLength(1)
    expect(entries[0]).toMatchObject({ ns: 'ITEM', url: 'currency' })
  })
})

describe('poe2Adapter characterization', () => {
  it('exposes PoE 2 metadata, filter groups, and currency defaults', () => {
    expect(poe2Adapter.id).toBe('poe2')
    expect(poe2Adapter.defaultWindowTitle).toBe('Path of Exile 2')
    expect(poe2Adapter.wikiHost).toBe('www.poe2wiki.net')
    expect(poe2Adapter.poedbHost).toBe('poe2db.tw')
    expect(poe2Adapter.craftOfExileGame).toBe('poe2')
    expect(poe2Adapter.armourFilterGroup).toBe('equipment_filters')
    expect(poe2Adapter.weaponFilterGroup).toBe('equipment_filters')
    expect(poe2Adapter.ilvlAndQualityFilterGroup).toBe('type_filters')
    expect(poe2Adapter.areaLevelFilterGroup).toBe('misc_filters')
    expect(poe2Adapter.supportsSplitFilter).toBe(false)
    expect(poe2Adapter.supportsPoe1Influences).toBe(false)
    expect(poe2Adapter.shouldValidateDelayedStats).toBe(false)
    expect(poe2Adapter.supportsBlightedMaps).toBe(false)
    expect(poe2Adapter.defaultTradeCurrency).toBe('exalted_divine')
    expect(poe2Adapter.strikeThroughExalted).toBe(false)
    expect(poe2Adapter.primaryCurrencyId).toBe('exalted')
    expect(poe2Adapter.getCurrencyIcon('exalted')).toBe('/images/poe2/exa.png')
    expect(poe2Adapter.getCurrencyIcon('divine')).toBe('/images/poe2/divine.png')
    expect(poe2Adapter.getCurrencyIcon('chaos')).toBe('/images/poe2/chaos.png')
    expect(poe2Adapter.getCurrencyIcon('unknown')).toBeUndefined()
  })

  it('always resolves poe2/en data path and overrides MAP_TIER and UNIDENTIFIED', () => {
    expect(poe2Adapter.resolveDataPath('en')).toBe('poe2/en')
    expect(poe2Adapter.resolveDataPath('pt-BR')).toBe('poe2/en')

    const loaded = asTranslationDict({ MAP_TIER: /Waystone Tier/, UNIDENTIFIED: 'LoadedUnid', RARITY: 'Rarity' })
    const fallback = asTranslationDict({ MAP_TIER: /Map Tier/, UNIDENTIFIED: 'Unidentified', QUALITY: 'Quality' })
    expect(poe2Adapter.normalizeClientStrings(loaded, fallback)).toEqual({
      MAP_TIER: /Map Tier/,
      UNIDENTIFIED: 'Unidentified',
      RARITY: 'Rarity',
      QUALITY: 'Quality'
    })
  })

  it('builds PoE 2 league URL and filters realm and permanent HC', () => {
    expect(poe2Adapter.getLeaguesUrl('https://www.pathofexile.com')).toBe(
      'https://www.pathofexile.com/api/trade2/data/leagues'
    )

    const parsed = poe2Adapter.parseLeaguesResponse({
      result: [
        { id: 'Standard', realm: 'poe2', text: 'Standard' },
        { id: 'Hardcore', realm: 'poe2', text: 'Hardcore' },
        { id: '專家模式', realm: 'poe2', text: '專家模式' },
        { id: 'Other', realm: 'poe1', text: 'Other' }
      ]
    })

    expect(parsed).toEqual([{ id: 'Standard', isPopular: true }])
  })

  it('builds PoE 2 trade and poe.ninja URLs', () => {
    expect(poe2Adapter.getTradeSearchApiUrl('www.pathofexile.com', 'Standard')).toBe(
      'www.pathofexile.com/api/trade2/search/poe2/Standard'
    )
    expect(poe2Adapter.getTradeFetchApiUrl('www.pathofexile.com', ['a', 'b'], 'qid')).toBe(
      'www.pathofexile.com/api/trade2/fetch/a,b?query=qid&realm=poe2'
    )
    expect(poe2Adapter.getTradeSearchWebUrl('www.pathofexile.com', 'Standard', 'qid')).toBe(
      'https://www.pathofexile.com/trade2/search/poe2/Standard/qid'
    )
    expect(poe2Adapter.getTradeSearchWebUrl('www.pathofexile.com', 'Standard', undefined, '{}')).toBe(
      'https://www.pathofexile.com/trade2/search/poe2/Standard?q={}'
    )
    expect(poe2Adapter.getTradeExchangeApiUrl('www.pathofexile.com', 'Standard')).toBe(
      'www.pathofexile.com/api/trade2/exchange/poe2/Standard'
    )
    expect(poe2Adapter.getTradeExchangeWebUrl('www.pathofexile.com', 'Standard', '{}')).toBe(
      'https://www.pathofexile.com/trade2/exchange/poe2/Standard?q={}'
    )
    expect(poe2Adapter.shouldSendCurrencyOption('chaos_divine')).toBe(false)
    expect(poe2Adapter.shouldSendCurrencyOption('exalted_divine')).toBe(true)
    expect(poe2Adapter.getPoeNinjaOverviewUrl('Standard')).toBe(
      'poe.ninja/poe2/api/economy/exchange/current/overview?league=Standard&type=Currency'
    )
    expect(poe2Adapter.getPoeNinjaExchangeOverviewUrl('Standard', 'Currency')).toBe(
      'poe.ninja/poe2/api/economy/exchange/current/overview?league=Standard&type=Currency'
    )
    expect(poe2Adapter.getPoeNinjaStashOverviewUrl('Standard', 'UniqueWeapons')).toBe(
      'poe.ninja/poe2/api/economy/stash/current/item/overview?league=Standard&type=UniqueWeapons'
    )
    expect(poe2Adapter.getPoeNinjaWebUrl('standard', 'currency', 'divine-orb')).toBe(
      'https://poe.ninja/poe2/economy/standard/currency/divine-orb'
    )
  })

  it('delegates PoE 2 parser, filter, tier, and volume hooks', () => {
    expect(poe2Adapter.shouldHideFixedStats).toBe(false)
    expect(poe2Adapter.shouldHideUniqueBaseImplicits).toBe(false)
    expect(poe2Adapter.showLowModTiers).toBe(true)

    const item = {} as ParsedItem
    poe2Adapter.parseSectionProps(['Waystone Tier: 15 (augmented)', 'Spirit: 50'], item)
    expect(item.waystoneTier).toBe(15)
    expect(item.spirit).toBe(50)
    expect(poe2Adapter.parseElementalDamageLine('Fire Damage: 10-20 (fire)')).toBe(15)
    expect(poe2Adapter.resolveModHeaderType('Rune Modifier')).toBe(ModifierType.Rune)
    expect(poe2Adapter.formatModTierLabel(2, 'prefix')).toBe('P2')
    expect(poe2Adapter.formatModTierLabel(3, 'suffix')).toBe('S3')
    expect(poe2Adapter.formatModTierLabel(4, undefined)).toBe('T4')
    expect(poe2Adapter.formatTradeVolume(500, 250)).toEqual({
      text: '2.0 div/h',
      liquidity: 'high',
      label: 'Alta'
    })
  })

  it('loads normalized PoE 2 ninja prices via injected fetch without network', async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('type=Currency')) {
        return new Response(JSON.stringify({
          core: {
            primary: 'divine',
            rates: { exalted: 100 },
            items: [{ id: 'exalted', name: 'Exalted Orb' }]
          },
          lines: [{ id: 'exalted', primaryValue: 0.01, volumePrimaryValue: 2400 }]
        }), { status: 200 })
      }
      if (url.includes('type=UniqueWeapons')) {
        return new Response(JSON.stringify({
          core: { primary: 'divine', rates: { exalted: 100 } },
          lines: [
            { name: 'Cool Sword', baseType: 'Iron Sword', primaryValue: 2 },
            { name: 'Corrupted Sword', baseType: 'Iron Sword', corrupted: true, primaryValue: 5 }
          ]
        }), { status: 200 })
      }
      return new Response('', { status: 404 })
    }) as typeof fetch

    const entries = await poe2Adapter.loadNinjaPrices!(
      'Standard',
      new AbortController().signal,
      mockFetch
    )

    expect(entries).toHaveLength(2)
    expect(entries[0]).toMatchObject({ ns: 'ITEM', url: 'currency' })
    expect(JSON.parse(entries[0].lines)).toEqual({
      name: 'Exalted Orb',
      chaos: 1,
      graph: [],
      volume: 10000
    })
    expect(entries[1]).toMatchObject({ ns: 'UNIQUE', url: 'unique-weapons' })
    expect(JSON.parse(entries[1].lines)).toEqual({
      name: 'Cool Sword',
      variant: 'Iron Sword',
      chaos: 200,
      graph: []
    })
  })
})
