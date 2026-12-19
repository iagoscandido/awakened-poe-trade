import type { StatFilter } from '../filters/interfaces'
import type { BareStatFilter, TradeStatGroup } from './types'

/**
 * Input structure describing mandatory (`allOf`) and threshold (`someOf`) trade stat families.
 */
export interface IWeightedGroup {
  someOf?: { min: number, ids: Array<StatFilter['tradeId']> }
  allOf?: Array<StatFilter['tradeId']>
}

/**
 * Computes normalized `min`/`max` bounds for a trade query filter, applying divisor and inversion.
 * @param roll - Stat roll configuration, if present.
 * @param divisor - Scaling divisor (e.g. `100` for `{div_by_100}` trade IDs).
 * @returns Normalized `{ min, max }` pair.
 */
export function getMinMax (roll: StatFilter['roll'], divisor: number): { min?: number, max?: number } {
  if (!roll) {
    return { min: undefined, max: undefined }
  }

  const sign = roll.tradeInvert ? -1 : 1
  const a = typeof roll.min === 'number' ? roll.min * sign / divisor : undefined
  const b = typeof roll.max === 'number' ? roll.max * sign / divisor : undefined

  return !roll.tradeInvert ? { min: a, max: b } : { min: b, max: a }
}

/**
 * Converts an `allOf` + `someOf` constraint into a weighted count query group
 * by repeating `allOf` IDs with weight surpassing the maximum `someOf` surplus.
 * @param group - Mandatory and threshold stat ID families.
 * @returns Weighted `{ value, filters }` slice for a `TradeStatGroup`.
 */
export function weightedGroupToQuery (group: IWeightedGroup): Pick<TradeStatGroup, 'value' | 'filters'> {
  const someOf = group.someOf ?? { min: 0, ids: [] }
  const allOf = group.allOf ?? []

  // max possible surplus from `someOf` ids
  const surplus = Math.max(0, someOf.ids.length - someOf.min)
  // the weight for all `allOf` conditions must overpower the `someOf` surplus
  const weight = surplus + 1

  const totalMin = someOf.min + allOf.length * weight
  const flatIds: string[] = []

  for (const familyIds of allOf) {
    for (const id of familyIds) {
      for (let i = 0; i < weight; i++) {
        flatIds.push(id)
      }
    }
  }
  flatIds.push(...someOf.ids.flatMap(familyIds => familyIds))

  return {
    value: { min: totalMin },
    filters: flatIds.map(id => ({ id }))
  }
}

/**
 * Appends a stat filter either directly to the default `and` group or as a `count >= 1` group
 * when multiple trade IDs represent alternative matches.
 * @param stat - Bare stat filter descriptor.
 * @param defaultAndGroup - Primary `and` stat group in the trade query.
 * @param allGroups - Full stat groups array to append `count` groups to.
 */
export function appendAndFilter (
  stat: BareStatFilter,
  defaultAndGroup: TradeStatGroup,
  allGroups: TradeStatGroup[]
): void {
  if (stat.tradeId.length === 1) {
    defaultAndGroup.filters.push(tradeIdToQuery(stat.tradeId[0], stat))
  } else {
    allGroups.push({
      type: 'count',
      value: { min: 1 },
      disabled: stat.disabled,
      filters: everyTradeIdToQuery(stat)
    })
  }
}

/**
 * Expands every trade ID in a stat filter into individual query filter entries.
 * @param stat - Bare stat filter descriptor.
 * @returns Array of trade query filter entries.
 */
export function everyTradeIdToQuery (stat: BareStatFilter) {
  return stat.tradeId.map(id => tradeIdToQuery(id, stat))
}

/**
 * Translates a single trade ID (handling `{div_by_100}`, `{empty}`, and `{empty_if_100}` directives)
 * into a trade query filter entry.
 * @param id - Trade stat ID string with optional prefix directive.
 * @param stat - Bare stat filter descriptor.
 * @returns Serialized trade query filter entry.
 */
export function tradeIdToQuery (id: string, stat: BareStatFilter) {
  let roll = stat.roll

  const divMinMax = id.startsWith('{div_by_100}') ? 100 : 1
  if (id.startsWith('{empty}') ||
    (id.startsWith('{empty_if_100}') && roll?.value === 100)
  ) {
    roll = undefined
  }
  if (id.startsWith('{')) {
    id = id.slice(id.indexOf('}') + 1)
  }

  return {
    id,
    value: {
      ...getMinMax(roll, divMinMax),
      option: stat.option != null
        ? stat.option.value
        : undefined
    },
    disabled: stat.disabled
  }
}

/**
 * Formats an item name or base type into a trade query field, wrapping with discriminator when set.
 * @param name - Display or trade name string.
 * @param discriminator - Optional trade site discriminator.
 * @returns Plain string or `{ discriminator, option }` object.
 */
export function nameToQuery (name: string, discriminator?: string) {
  if (!discriminator) {
    return name
  } else {
    return {
      discriminator,
      option: name
    }
  }
}
