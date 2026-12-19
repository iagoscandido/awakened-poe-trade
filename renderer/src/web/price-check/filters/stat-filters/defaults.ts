import type { StatFilter } from '../interfaces'

/**
 * Enables all non-hidden stat filters.
 * @param filters - Mutable stat filter list.
 */
export function enableAllFilters (filters: StatFilter[]): void {
  for (const filter of filters) {
    if (!filter.hidden) {
      filter.disabled = false
    }
  }
}

/**
 * Enables non-hidden filters without a roll goodness score or meeting the threshold.
 * @param filters - Mutable stat filter list.
 * @param abovePct - Minimum goodness ratio (0..1) required to auto-enable a rolled filter.
 */
export function enableGoodRolledFilters (filters: StatFilter[], abovePct: number): void {
  for (const filter of filters) {
    if (filter.hidden) continue
    if (!filter.roll || filter.roll.goodness == null) {
      filter.disabled = false
      continue
    }

    if (filter.roll.goodness >= abovePct) {
      filter.disabled = false
    }
  }
}
