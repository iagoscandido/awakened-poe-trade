import { describe, it, expect, vi } from 'vitest'
import { StatBetter } from '@/assets/data/interfaces'
import type { ParsedItem } from './ParsedItem'
import { ModifierType, type StatCalculated } from './modifiers'
import {
  QUALITY_STATS,
  calcPropPercentile,
  getPropQuality,
  getTradeMaxQuality,
  propAt20Quality
} from './calc-q20'

vi.mock('@/assets/data', () => ({
  stat: (text: string) => text
}))

/**
 * Creates a minimal `StatCalculated` entry for Q20 property calculation tests.
 * @param ref - Canonical stat reference string.
 * @param value - Rolled stat value.
 * @param min - Minimum roll value.
 * @param max - Maximum roll value.
 * @returns Minimal `StatCalculated` entry.
 */
function makeStatCalc (
  ref: string,
  value: number,
  min = value,
  max = value
): StatCalculated {
  return {
    type: ModifierType.Explicit,
    stat: {
      ref,
      better: StatBetter.PositiveRoll,
      matchers: [{ string: ref }],
      trade: { ids: {} }
    },
    sources: [{
      modifier: { info: { type: ModifierType.Explicit, tags: [] }, stats: [] },
      stat: {
        stat: { ref, better: StatBetter.PositiveRoll, matchers: [{ string: ref }], trade: { ids: {} } },
        translation: { string: ref }
      },
      contributes: { value, min, max }
    }]
  }
}

describe('getTradeMaxQuality & getPropQuality', () => {
  it('applies at least 20% trade quality and preserves higher quality', () => {
    expect(getTradeMaxQuality({ quality: undefined, statsByType: [] } as unknown as ParsedItem)).toBe(20)
    expect(getTradeMaxQuality({ quality: 12, statsByType: [] } as unknown as ParsedItem)).toBe(20)
    expect(getTradeMaxQuality({ quality: 28, statsByType: [] } as unknown as ParsedItem)).toBe(28)

    expect(getPropQuality({ quality: undefined, statsByType: [] } as unknown as ParsedItem)).toBe(0)
    expect(getPropQuality({ quality: 14, statsByType: [] } as unknown as ParsedItem)).toBe(14)
  })

  it('returns 0 quality when a quality-changing enchant is present', () => {
    const item = {
      quality: 20,
      statsByType: [makeStatCalc('Quality does not increase Defences', 1)]
    } as unknown as ParsedItem

    expect(getTradeMaxQuality(item)).toBe(0)
    expect(getPropQuality(item)).toBe(0)
  })
})

describe('propAt20Quality', () => {
  it('scales a 0% quality item up to 20% quality accurately', () => {
    // Base armour = 100, flat = +50, incr = +100% -> total at 0% quality = (100 + 50) * 2.0 = 300
    // At 20% quality (PoE 3.25+ multiplicative quality) -> 300 * 1.2 = 360
    const item = {
      quality: 0,
      statsByType: [
        makeStatCalc('+# to Armour', 50, 40, 60),
        makeStatCalc('#% increased Armour', 100, 80, 120)
      ]
    } as unknown as ParsedItem

    const { roll } = propAt20Quality(300, QUALITY_STATS.ARMOUR, undefined, item)
    expect(roll.value).toBeCloseTo(360, 6)
    expect(roll.min).toBeCloseTo((100 + 40) * 1.8 * 1.2, 6)
    expect(roll.max).toBeCloseTo((100 + 60) * 2.2 * 1.2, 6)
  })

  it('returns zeroed roll when increased percentage is -100% (NaN guard)', () => {
    const item = {
      quality: 0,
      statsByType: [makeStatCalc('#% increased Armour', -100)]
    } as unknown as ParsedItem

    const { roll } = propAt20Quality(0, QUALITY_STATS.ARMOUR, undefined, item)
    expect(roll).toEqual({ value: 0, min: 0, max: 0 })
  })
})

describe('calcPropPercentile', () => {
  it('calculates and clamps base roll percentile between 0 and 100', () => {
    const item = { quality: 0, statsByType: [] } as unknown as ParsedItem

    expect(calcPropPercentile(150, [100, 200], QUALITY_STATS.ARMOUR, item)).toBe(50)
    expect(calcPropPercentile(100, [100, 200], QUALITY_STATS.ARMOUR, item)).toBe(0)
    expect(calcPropPercentile(200, [100, 200], QUALITY_STATS.ARMOUR, item)).toBe(100)
    expect(calcPropPercentile(250, [100, 200], QUALITY_STATS.ARMOUR, item)).toBe(100)
    expect(calcPropPercentile(50, [100, 200], QUALITY_STATS.ARMOUR, item)).toBe(0)
  })
})
