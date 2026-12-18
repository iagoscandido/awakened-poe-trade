import { describe, it, expect } from 'vitest'
import { StatBetter, type Stat } from '@/assets/data/interfaces'
import type { ParsedModifier } from './advanced-mod-desc'
import {
  ModifierType,
  statSourcesTotal,
  sumStatsByModType,
  translateStatWithRoll,
  type StatCalculated,
  type StatSource
} from './modifiers'

/**
 * Creates a minimal `ParsedModifier` fixture for unit testing modifier aggregation.
 * @param type - Modifier type (e.g. Explicit, Enchant, Implicit).
 * @param ref - Canonical stat reference string.
 * @param value - Rolled stat value.
 * @param option - Whether the stat uses discrete trade option IDs.
 * @returns Minimal `ParsedModifier` instance.
 */
function makeModifier (
  type: ModifierType,
  ref: string,
  value: number,
  option = false
): ParsedModifier {
  const stat: Stat = {
    ref,
    better: StatBetter.PositiveRoll,
    matchers: [{ string: ref }],
    trade: {
      ids: { [type]: ['stat_id'] },
      ...(option ? { option: true } : {})
    }
  }
  return {
    info: { type, tags: [] },
    stats: [{
      stat,
      translation: { string: ref },
      roll: { value, min: value, max: value, dp: false, unscalable: false }
    }]
  }
}

describe('sumStatsByModType', () => {
  it('merges identical stats of the same ModifierType into a single StatCalculated', () => {
    const mods = [
      makeModifier(ModifierType.Explicit, '+# to maximum Life', 40),
      makeModifier(ModifierType.Explicit, '+# to maximum Life', 30)
    ]

    const result = sumStatsByModType(mods)
    expect(result).toHaveLength(1)
    expect(result[0].sources).toHaveLength(2)
    expect(statSourcesTotal(result[0].sources)).toEqual({ value: 70, min: 70, max: 70 })
  })

  it('keeps identical stats separate across different ModifierTypes', () => {
    const mods = [
      makeModifier(ModifierType.Implicit, '+# to maximum Life', 25),
      makeModifier(ModifierType.Explicit, '+# to maximum Life', 50)
    ]

    const result = sumStatsByModType(mods)
    expect(result).toHaveLength(2)
    expect(result[0].type).toBe(ModifierType.Implicit)
    expect(result[1].type).toBe(ModifierType.Explicit)
  })

  it('keeps option stats with identical ref separate (e.g. dual Allocates on Twisted Amulet)', () => {
    const mods = [
      makeModifier(ModifierType.Enchant, 'Allocates #', 12345, true),
      makeModifier(ModifierType.Enchant, 'Allocates #', 67890, true)
    ]

    const result = sumStatsByModType(mods)
    expect(result).toHaveLength(2)
    expect(result[0].sources[0].contributes?.value).toBe(12345)
    expect(result[1].sources[0].contributes?.value).toBe(67890)
  })
})

describe('statSourcesTotal', () => {
  it('returns undefined when no source contributes a roll', () => {
    const emptySource = { modifier: {} as ParsedModifier, stat: {} as StatSource['stat'] }
    expect(statSourcesTotal([emptySource])).toBeUndefined()
  })

  it('supports both sum and max aggregation modes', () => {
    const sources: StatSource[] = [
      { modifier: {} as ParsedModifier, stat: {} as StatSource['stat'], contributes: { value: 10, min: 5, max: 15 } },
      { modifier: {} as ParsedModifier, stat: {} as StatSource['stat'], contributes: { value: 25, min: 20, max: 30 } }
    ]

    expect(statSourcesTotal(sources, 'sum')).toEqual({ value: 35, min: 25, max: 45 })
    expect(statSourcesTotal(sources, 'max')).toEqual({ value: 25, min: 20, max: 30 })
  })
})

describe('translateStatWithRoll', () => {
  it('selects negated matcher for negative rolls and positive matcher otherwise', () => {
    const calc: StatCalculated = {
      type: ModifierType.Explicit,
      sources: [],
      stat: {
        ref: '#% increased Attack Speed',
        better: StatBetter.PositiveRoll,
        trade: { ids: {} },
        matchers: [
          { string: '#% increased Attack Speed' },
          { string: '#% reduced Attack Speed', negate: true }
        ]
      }
    }

    expect(translateStatWithRoll(calc, { value: 12, min: 10, max: 15 })).toEqual({
      string: '#% increased Attack Speed',
      negate: false,
      dp: false
    })
    expect(translateStatWithRoll(calc, { value: -8, min: -10, max: -5 })).toEqual({
      string: '#% reduced Attack Speed',
      negate: true,
      dp: false
    })
  })
})
