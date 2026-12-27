import { describe, expect, it } from 'vitest'
import {
  createPoeNinjaMarketSummary,
  getPoeNinjaExchangeType,
  sparklinePolyline
} from '@/web/background/poe-ninja-exchange'
import type { PoeNinjaExchangeOverview, PoeNinjaExchangeType } from '@/web/background/poe-ninja-exchange'

describe('PoE Ninja exchange categories', () => {
  it('maps each supported PoE 1 exchange category from representative item tags', () => {
    const categories: Array<[string, PoeNinjaExchangeType]> = [
      ['allflame-ember', 'AllflameEmber'],
      ['runegraft', 'Runegraft'],
      ['tattoo', 'Tattoo'],
      ['omen', 'Omen'],
      ['djinn-coin', 'DjinnCoin'],
      ['ducat', 'Ducat'],
      ['enshrouding-crystal', 'EnshroudingCrystal'],
      ['artifact', 'Artifact'],
      ['sepia-oil', 'Oil'],
      ['delirium-orb', 'DeliriumOrb'],
      ['scarab', 'Scarab'],
      ['astrolabe', 'Astrolabe'],
      ['abyss-thread', 'Thread'],
      ['fossil', 'Fossil'],
      ['resonator', 'Resonator'],
      ['essence', 'Essence'],
      ['splinter', 'Fragment'],
      ['orb-of-alchemy', 'Currency']
    ]

    for (const [tradeTag, expected] of categories) {
      expect(getPoeNinjaExchangeType('poe1', {
        namespace: 'ITEM',
        name: tradeTag,
        refName: tradeTag,
        icon: '',
        tradeTag,
        exchangeable: true
      })).toBe(expected)
    }

    expect(getPoeNinjaExchangeType('poe1', {
      namespace: 'DIVINATION_CARD',
      name: 'The Doctor',
      refName: 'The Doctor',
      icon: ''
    })).toBe('DivinationCard')
  })

  it('maps PoE 2 specialized exchange categories from item metadata', () => {
    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Greater Essence of Abrasion',
      refName: 'Greater Essence of Abrasion',
      icon: '',
      tradeTag: 'greater-essence-of-abrasion',
      craftable: { category: 'Currency' }
    })).toBe('Essences')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Aldur’s Saga',
      refName: "Aldur's Saga",
      icon: '',
      tradeTag: 'aldurs-saga',
      craftable: { category: 'Omen' }
    })).toBe('Ritual')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Ancient Jawbone',
      refName: 'Ancient Jawbone',
      icon: 'https://example.test/Currency/Abyss/AncientJawbone.png',
      tradeTag: 'ancient-jawbone',
      craftable: { category: 'Currency' }
    }, 'Currency')).toBe('Abyss')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Adept Rune',
      refName: 'Adept Rune',
      icon: '',
      tradeTag: 'adept-rune',
      craftable: { category: 'SoulCore' }
    }, 'Currency')).toBe('Runes')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Simulacrum',
      refName: 'Simulacrum',
      icon: '',
      tradeTag: 'simulacrum',
      craftable: { category: 'MapFragment' }
    }, 'Currency')).toBe('Delirium')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Adaptive Alloy',
      refName: 'Adaptive Alloy',
      icon: 'https://example.test/ChippedVerisium.png',
      tradeTag: 'adaptive-alloy',
      craftable: { category: 'Currency' }
    }, 'Currency')).toBe('Verisium')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Carved Cunning',
      refName: 'Carved Cunning',
      icon: '',
      tradeTag: 'carved-cunning',
      craftable: { category: 'SoulCore' }
    }, 'Currency')).toBe('Expedition')

    expect(getPoeNinjaExchangeType('poe2', {
      namespace: 'ITEM',
      name: 'Omen of Abyssal Echoes',
      refName: 'Omen of Abyssal Echoes',
      icon: '',
      tradeTag: 'omen-of-abyssal-echoes',
      craftable: { category: 'Omen' }
    }, 'Currency')).toBe('Ritual')
  })
})

describe('PoE Ninja market summary', () => {
  const overview: PoeNinjaExchangeOverview = {
    core: {
      primary: 'divine',
      secondary: 'chaos',
      rates: {
        exalted: 10,
        chaos: 2
      }
    },
    items: [{ id: 'mirror', name: 'Mirror of Kalandra' }],
    lines: [{
      id: 'mirror',
      primaryValue: 100,
      maxVolumeCurrency: 'exalted',
      maxVolumeRate: 0.1,
      volumePrimaryValue: 500,
      sparkline: { data: [1, null, 2, 4] }
    }]
  }
  const mirror = {
    namespace: 'ITEM' as const,
    name: 'Mirror of Kalandra',
    refName: 'Mirror of Kalandra',
    icon: '',
    tradeTag: 'mirror'
  }

  it('converts the reference value to each game currency and totals the current stack', () => {
    expect(createPoeNinjaMarketSummary(overview, 'poe2', mirror, 'Currency', 2)).toEqual({
      mainCurrency: 'exalted',
      mainValue: 1000,
      highestVolumeCurrency: 'exalted',
      values: [
        { currency: 'exalted', value: 1000 },
        { currency: 'chaos', value: 200 },
        { currency: 'divine', value: 100 }
      ],
      stackValues: [
        { currency: 'exalted', value: 2000 },
        { currency: 'chaos', value: 400 },
        { currency: 'divine', value: 200 }
      ],
      sparkline: [1, 2, 4]
    })
  })

  it('uses the game currency order when the highest-volume pair is not a displayed currency', () => {
    const result = createPoeNinjaMarketSummary({
      ...overview,
      lines: [{ ...overview.lines[0], maxVolumeCurrency: 'regal' }]
    }, 'poe1', mirror, 'Currency')

    expect(result?.mainCurrency).toBe('chaos')
    expect(result?.values).toEqual([
      { currency: 'chaos', value: 200 },
      { currency: 'divine', value: 100 }
    ])
    expect(result?.highestVolumeCurrency).toBeUndefined()
  })

  it('does not create a summary when the item is absent from the overview', () => {
    expect(createPoeNinjaMarketSummary(overview, 'poe2', {
      ...mirror,
      name: 'Missing Item',
      refName: 'Missing Item',
      tradeTag: 'missing'
    }, 'Currency')).toBeUndefined()
    expect(createPoeNinjaMarketSummary(overview, 'poe2', {
      ...mirror,
      name: 'Missing Item',
      refName: 'Missing Item',
      tradeTag: undefined
    }, 'Currency')).toBeUndefined()
  })

  it('creates a compact trend line only when at least two samples exist', () => {
    expect(sparklinePolyline([4, 4, 4])).toBe('2.0,14.0 32.0,14.0 62.0,14.0')
    expect(sparklinePolyline([1])).toBe('')
  })
})
