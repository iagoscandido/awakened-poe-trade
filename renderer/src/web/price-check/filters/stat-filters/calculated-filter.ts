import { ItemCategory, ItemRarity, type ParsedItem } from '@/parser'
import { ModifierType, statSourcesTotal, translateStatWithRoll, type StatCalculated } from '@/parser/modifiers'
import { StatBetter } from '@/assets/data'
import { percentRoll, percentRollDelta, roundRoll } from '../util'
import { FilterTag, type StatFilter } from '../interfaces'
import { decodeOils } from '../pseudo/anointments'
import { filterAdjustmentForNegate, filterFillMinMax } from './roll-adjustments'

/**
 * Converts a calculated modifier into a UI-ready `StatFilter`, computing default roll bounds,
 * goodness score, option values, and negation adjustments when needed.
 * @param calc - Aggregated modifier entry.
 * @param percent - Default search range percentage.
 * @param item - Parsed source item.
 * @returns Normalized `StatFilter` descriptor.
 */
export function calculatedStatToFilter (
  calc: StatCalculated,
  percent: number,
  item: ParsedItem
): StatFilter {
  const { stat, sources, type } = calc
  let filter: StatFilter

  if (stat.trade.option) {
    filter = {
      tradeId: stat.trade.ids[type],
      statRef: stat.ref,
      text: sources[0].stat.translation.string,
      tag: (type === ModifierType.Enchant)
        ? FilterTag.Enchant
        : FilterTag.Variant,
      reminderText: sources[0].stat.stat.reminderText,
      sources: sources,
      option: {
        value: sources[0].contributes!.value
      },
      disabled: false
    }
  }

  const roll = statSourcesTotal(
    calc.sources,
    (item.info.refName === 'Mirrored Tablet') ? 'max' : 'sum'
  )
  const translation = translateStatWithRoll(calc, roll)

  filter ??= {
    tradeId: stat.trade.ids[type],
    statRef: stat.ref,
    text: translation.string,
    tag: type,
    oils: decodeOils(calc),
    reminderText: sources.find(({ stat }) => stat.stat.reminderText != null)?.stat.stat.reminderText,
    sources: sources,
    roll: undefined,
    disabled: true
  }

  if (calc.stat.better === StatBetter.NotComparable) {
    if (type !== ModifierType.Enchant) {
      filter.tag = FilterTag.Variant
    }
    if (!filter.oils) {
      filter.disabled = false
    }
  }

  if (
    type === ModifierType.Implicit ||
    type === ModifierType.Explicit
  ) {
    if (type === ModifierType.Explicit && item.info.unique) {
      if (item.info.unique.fixedStats) {
        const fixedStats = item.info.unique.fixedStats
        if (!fixedStats.includes(filter.statRef)) {
          filter.tag = FilterTag.Variant
        }
      } else if (sources.some(s =>
        s.modifier.info.generation === 'prefix' ||
        s.modifier.info.generation === 'suffix'
      )) {
        // recognized unveiled mods are overridden below, this is kept as fallback
        filter.tag = FilterTag.Variant
      }
    }

    const mechanic = sources.find(s => s.modifier.info.mechanic != null)?.modifier.info.mechanic
    if (mechanic) {
      filter.tag = mechanic
    }
  }

  if (roll && !filter.option) {
    if (
      (item.rarity === ItemRarity.Magic && (item.isUnmodifiable || item.isCorrupted || item.isMirrored)) ||
      item.info.refName === 'Viscera'
    ) {
      percent = 0
    } else if (
      item.rarity === ItemRarity.Unique ||
      (item.rarity === ItemRarity.Magic && item.category === ItemCategory.Jewel) ||
      calc.sources.some(({ modifier }) => modifier.info.tier === 1 && modifier.info.type === ModifierType.Fractured)
    ) {
      const perfectRoll = (
        (calc.stat.better === StatBetter.PositiveRoll && roll.value >= roll.max) ||
        (calc.stat.better === StatBetter.NegativeRoll && roll.value <= roll.min)
      )
      if (perfectRoll) {
        percent = 0
      }
    }

    let goodness: number | undefined
    if (calc.stat.better !== StatBetter.NotComparable) {
      if (roll.min === roll.max) {
        goodness = 1
      } else {
        goodness = (roll.value - roll.min) / (roll.max - roll.min)
        if (calc.stat.better === StatBetter.NegativeRoll) {
          goodness = 1 - goodness
        }
      }
    }

    const dp =
      calc.stat.dp ||
      calc.sources.some(s => s.stat.stat.ref === calc.stat.ref && s.stat.roll?.dp)

    const filterBounds = {
      min: percentRoll(roll.min, -0, Math.floor, dp),
      max: percentRoll(roll.max, +0, Math.ceil, dp)
    }

    const filterDefault = (calc.stat.better === StatBetter.NotComparable)
      ? { min: roll.value, max: roll.value }
      : (item.rarity === ItemRarity.Unique)
          ? {
              min: percentRollDelta(roll.value, (roll.max - roll.min), -percent, Math.floor, dp),
              max: percentRollDelta(roll.value, (roll.max - roll.min), +percent, Math.ceil, dp)
            }
          : {
              min: percentRoll(roll.value, -percent, Math.floor, dp),
              max: percentRoll(roll.value, +percent, Math.ceil, dp)
            }
    filterDefault.min = Math.max(filterDefault.min, filterBounds.min)
    filterDefault.max = Math.min(filterDefault.max, filterBounds.max)

    filter.roll = {
      value: roundRoll(roll.value, dp),
      min: undefined,
      max: undefined,
      default: filterDefault,
      bounds: (roll.min !== roll.max && calc.stat.better !== StatBetter.NotComparable)
        ? filterBounds
        : undefined,
      dp: dp,
      isNegated: false,
      tradeInvert: calc.stat.trade.inverted,
      goodness
    }

    filterFillMinMax(filter.roll, calc.stat.better)

    if (translation.negate) {
      filterAdjustmentForNegate(filter.roll)
    }
  }

  return filter
}
