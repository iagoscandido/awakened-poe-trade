import { describe, it, expect } from 'vitest'
import type { TradeStatGroup } from './types'
import {
  appendAndFilter,
  everyTradeIdToQuery,
  getMinMax,
  nameToQuery,
  tradeIdToQuery,
  weightedGroupToQuery
} from './query-helpers'

describe('trade query-helpers', () => {
  it('computes min/max with divisor and tradeInvert handling', () => {
    expect(getMinMax(undefined, 1)).toEqual({ min: undefined, max: undefined })
    expect(getMinMax({
      value: 50,
      min: 40,
      max: 60,
      default: { min: 40, max: 60 },
      dp: false,
      isNegated: false,
      tradeInvert: false
    }, 1)).toEqual({ min: 40, max: 60 })
    expect(getMinMax({
      value: 50,
      min: 20,
      max: 80,
      default: { min: 20, max: 80 },
      dp: false,
      isNegated: false,
      tradeInvert: true
    }, 10)).toEqual({ min: -8, max: -2 })
  })

  it('expands directives in tradeIdToQuery', () => {
    expect(tradeIdToQuery('{div_by_100}stat.foo', {
      tradeId: ['{div_by_100}stat.foo'],
      disabled: false,
      roll: { value: 200, min: 150, max: 250, default: { min: 150, max: 250 }, dp: false, isNegated: false, tradeInvert: false }
    })).toEqual({
      id: 'stat.foo',
      value: { min: 1.5, max: 2.5, option: undefined },
      disabled: false
    })

    expect(tradeIdToQuery('{empty_if_100}stat.bar', {
      tradeId: ['{empty_if_100}stat.bar'],
      disabled: false,
      roll: { value: 100, min: 100, max: 100, default: { min: 100, max: 100 }, dp: false, isNegated: false, tradeInvert: false }
    })).toEqual({
      id: 'stat.bar',
      value: { min: undefined, max: undefined, option: undefined },
      disabled: false
    })
  })

  it('appends single tradeId to default AND group and multiple tradeIds as count group', () => {
    const qAnd: TradeStatGroup = { type: 'and', filters: [] }
    const allGroups: TradeStatGroup[] = [qAnd]

    appendAndFilter({ tradeId: ['stat.single'], disabled: false }, qAnd, allGroups)
    expect(qAnd.filters).toHaveLength(1)
    expect(allGroups).toHaveLength(1)

    appendAndFilter({ tradeId: ['stat.a', 'stat.b'], disabled: true }, qAnd, allGroups)
    expect(allGroups).toHaveLength(2)
    expect(allGroups[1]).toEqual({
      type: 'count',
      value: { min: 1 },
      disabled: true,
      filters: everyTradeIdToQuery({ tradeId: ['stat.a', 'stat.b'], disabled: true })
    })
  })

  it('builds weighted count query with allOf overpowering someOf surplus', () => {
    const res = weightedGroupToQuery({
      allOf: [['skill.main']],
      someOf: { min: 1, ids: [['sup.1'], ['sup.2'], ['sup.3']] }
    })

    // surplus = 3 - 1 = 2 -> weight = 3 -> totalMin = 1 + 1 * 3 = 4
    expect(res.value).toEqual({ min: 4 })
    expect(res.filters).toEqual([
      { id: 'skill.main' },
      { id: 'skill.main' },
      { id: 'skill.main' },
      { id: 'sup.1' },
      { id: 'sup.2' },
      { id: 'sup.3' }
    ])
  })

  it('formats names with optional discriminator', () => {
    expect(nameToQuery('Headhunter')).toBe('Headhunter')
    expect(nameToQuery('Shrine', 'warbands')).toEqual({ discriminator: 'warbands', option: 'Shrine' })
  })
})
