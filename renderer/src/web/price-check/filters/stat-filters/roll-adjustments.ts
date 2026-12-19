import { StatBetter } from '@/assets/data'
import type { StatFilter } from '../interfaces'

/**
 * Initializes default `min`/`max` search bounds on a stat roll based on its desirability direction.
 * @param roll - Mutable roll descriptor.
 * @param better - Direction indicator (`PositiveRoll`, `NegativeRoll`, or `NotComparable`).
 */
export function filterFillMinMax (
  roll: NonNullable<StatFilter['roll']>,
  better: StatBetter
): void {
  switch (better) {
    case StatBetter.PositiveRoll:
      roll.min = roll.default.min
      break
    case StatBetter.NegativeRoll:
      roll.max = roll.default.max
      break
    case StatBetter.NotComparable:
      roll.min = roll.default.min
      roll.max = roll.default.max
      break
  }
}

/**
 * Inverts a roll's bounds, defaults, value, and `tradeInvert` flag when the displayed
 * stat translation negates the underlying trade stat.
 * @param roll - Mutable roll descriptor to negate in place.
 */
export function filterAdjustmentForNegate (
  roll: NonNullable<StatFilter['roll']>
): void {
  roll.tradeInvert = !roll.tradeInvert
  roll.isNegated = true
  const swap = structuredClone(roll)

  if (swap.bounds && roll.bounds) {
    roll.bounds.min = -1 * swap.bounds.max
    roll.bounds.max = -1 * swap.bounds.min
  }

  roll.default.min = -1 * swap.default.max
  roll.default.max = -1 * swap.default.min

  roll.value = -1 * swap.value
  roll.min = (typeof swap.max === 'number')
    ? -1 * swap.max
    : undefined
  roll.max = (typeof swap.min === 'number')
    ? -1 * swap.min
    : undefined
}
