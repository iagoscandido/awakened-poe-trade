import { describe, it, expect, vi } from 'vitest'
import { ItemRarity, type ParsedItem } from '@/parser'
import { StatBetter } from '@/assets/data'
import { poe1Adapter, poe2Adapter } from '@/games'
import { FilterTag, type StatFilter } from '../interfaces'
import { filterAdjustmentForNegate, filterFillMinMax } from './roll-adjustments'
import { enableAllFilters, enableGoodRolledFilters } from './defaults'
import { applyClusterJewelRules, applyFlaskRules } from './special-rules'
import { hideNotVariableStat } from './visibility-rules'

vi.mock('@/web/Config', () => ({
  AppConfig: () => ({ game: 'poe1', language: 'en', useIntlSite: false }),
  poeWebApi: () => 'www.pathofexile.com'
}))

vi.mock('@/assets/data', () => ({
  StatBetter: {
    NegativeRoll: -1,
    NotComparable: 0,
    PositiveRoll: 1
  },
  stat: (text: string) => text,
  ITEM_BY_REF: () => undefined
}))

vi.mock('@/parser/calc-q20', () => ({
  getPropQuality: () => 20,
  QUALITY_CHANGING_ENCHANT: []
}))

describe('stat-filters roll-adjustments', () => {
  it('fills min/max based on StatBetter direction', () => {
    const pos = {
      value: 50,
      min: undefined,
      max: undefined,
      default: { min: 45, max: 55 },
      dp: false,
      isNegated: false
    }
    filterFillMinMax(pos, StatBetter.PositiveRoll)
    expect(pos.min).toBe(45)
    expect(pos.max).toBeUndefined()

    const neg = { ...pos, min: undefined, max: undefined }
    filterFillMinMax(neg, StatBetter.NegativeRoll)
    expect(neg.min).toBeUndefined()
    expect(neg.max).toBe(55)

    const neutral = { ...pos, min: undefined, max: undefined }
    filterFillMinMax(neutral, StatBetter.NotComparable)
    expect(neutral.min).toBe(45)
    expect(neutral.max).toBe(55)
  })

  it('negates value, defaults, bounds, and toggles tradeInvert', () => {
    const roll = {
      value: 10,
      min: 8,
      max: 12,
      default: { min: 8, max: 12 },
      bounds: { min: 5, max: 15 },
      dp: false,
      isNegated: false,
      tradeInvert: false
    }

    filterAdjustmentForNegate(roll)

    expect(roll.isNegated).toBe(true)
    expect(roll.tradeInvert).toBe(true)
    expect(roll.value).toBe(-10)
    expect(roll.min).toBe(-12)
    expect(roll.max).toBe(-8)
    expect(roll.default).toEqual({ min: -12, max: -8 })
    expect(roll.bounds).toEqual({ min: -15, max: -5 })
  })
})

describe('stat-filters defaults and special rules', () => {
  it('enables non-hidden filters and goodness-gated filters', () => {
    const filters: StatFilter[] = [
      { tradeId: ['a'], statRef: 'a', text: 'a', tag: FilterTag.Explicit, sources: [], disabled: true },
      { tradeId: ['b'], statRef: 'b', text: 'b', tag: FilterTag.Explicit, sources: [], disabled: true, hidden: 'hide' },
      {
        tradeId: ['c'],
        statRef: 'c',
        text: 'c',
        tag: FilterTag.Explicit,
        sources: [],
        disabled: true,
        roll: { value: 10, min: 10, max: undefined, default: { min: 10, max: 10 }, dp: false, isNegated: false, goodness: 0.5 }
      },
      {
        tradeId: ['d'],
        statRef: 'd',
        text: 'd',
        tag: FilterTag.Explicit,
        sources: [],
        disabled: true,
        roll: { value: 10, min: 10, max: undefined, default: { min: 10, max: 10 }, dp: false, isNegated: false, goodness: 0.8 }
      }
    ]

    enableGoodRolledFilters(filters, 0.66)
    expect(filters.map(f => f.disabled)).toEqual([false, true, true, false])

    enableAllFilters(filters)
    expect(filters.map(f => f.disabled)).toEqual([false, true, false, false])
  })

  it('applies cluster jewel passive rules and hides constant socket stat', () => {
    const filters: StatFilter[] = [
      {
        tradeId: ['s'],
        statRef: '# Added Passive Skills are Jewel Sockets',
        text: 's',
        tag: FilterTag.Enchant,
        sources: [],
        disabled: false
      },
      {
        tradeId: ['p'],
        statRef: 'Adds # Passive Skills',
        text: 'p',
        tag: FilterTag.Enchant,
        sources: [],
        disabled: true,
        roll: { value: 4, min: 4, max: 4, default: { min: 4, max: 4 }, dp: false, isNegated: false }
      }
    ]

    applyClusterJewelRules(filters, false)
    expect(filters[0].hidden).toBe('filters.hide_const_roll')
    expect(filters[0].disabled).toBe(true)
    expect(filters[1].disabled).toBe(false)
    expect(filters[1].roll?.max).toBe(5)
  })

  it('hides flask enchants when no Enkindling Orb mod is present', () => {
    const enchant: StatFilter = {
      tradeId: ['e'],
      statRef: 'Other enchant',
      text: 'e',
      tag: FilterTag.Enchant,
      sources: [],
      disabled: false
    }
    applyFlaskRules([enchant])
    expect(enchant.hidden).toBe('hide_harvest_and_instilling')
    expect(enchant.disabled).toBe(true)
  })
})

describe('hideNotVariableStat game adapter isolation', () => {
  it('hides fixed stats on PoE 1 uniques and leaves them visible (disabled) on PoE 2 uniques', () => {
    const uniqueItem = {
      rarity: ItemRarity.Unique,
      isCorrupted: false,
      quality: 0,
      newMods: []
    } as unknown as ParsedItem

    const poe1Filter: StatFilter = {
      tradeId: ['explicit.fixed'],
      statRef: 'Fixed',
      text: 'Fixed',
      tag: FilterTag.Explicit,
      sources: [],
      disabled: false
    }
    hideNotVariableStat(poe1Filter, uniqueItem, poe1Adapter)
    expect(poe1Filter.hidden).toBe('filters.hide_const_roll')
    expect(poe1Filter.disabled).toBe(true)

    const poe2Filter: StatFilter = {
      tradeId: ['explicit.fixed'],
      statRef: 'Fixed',
      text: 'Fixed',
      tag: FilterTag.Explicit,
      sources: [],
      disabled: false
    }
    hideNotVariableStat(poe2Filter, uniqueItem, poe2Adapter)
    expect(poe2Filter.hidden).toBeUndefined()
    expect(poe2Filter.disabled).toBe(true)
  })
})
