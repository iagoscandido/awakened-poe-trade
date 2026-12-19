import { StatBetter, type Stat } from '@/assets/data'
import { ModifierType, type StatRoll, type StatSource } from '@/parser/modifiers'
import { FilterTag, type InternalTradeId, type StatFilter } from '../interfaces'
import { calculatedStatToFilter } from '../stat-filters/calculated-filter'
import type { FiltersCreationContext } from '../create-stat-filters'

export const BASE_PCTL_AFFECTED_IDS = ['item.armour', 'item.evasion_rating', 'item.energy_shield', 'item.ward']

/**
 * Removes raw modifier entries already folded into a synthesized equipment property filter.
 * @param ctx - Mutable filter creation context.
 * @param stats - Set of stat reference strings to strip.
 */
export function removeUsedStats (ctx: FiltersCreationContext, stats: Set<string>): void {
  ctx.statsByType = ctx.statsByType.filter(m => !stats.has(m.stat.ref))
}

/**
 * Creates a `FilterTag.Property` filter from a synthesized equipment/item property roll.
 * @param opts - Property filter parameters.
 * @param ctx - Active filter creation context.
 * @returns Configured `StatFilter` tagged as `Property`.
 */
export function propToFilter (opts: {
  ref: string
  tradeId: InternalTradeId
  roll: StatRoll | undefined
  sources: StatSource[]
  dp?: boolean
  disabled?: StatFilter['disabled']
  hidden?: StatFilter['hidden']
}, ctx: FiltersCreationContext): StatFilter {
  const stat: Stat = {
    ref: opts.ref,
    matchers: [{ string: opts.ref }],
    trade: { ids: { pseudo: [opts.tradeId] } },
    better: StatBetter.PositiveRoll
  }
  const filter = noSourcePseudoToFilter({
    pseudo: stat,
    roll: opts.roll,
    dp: opts.dp,
    disabled: opts.disabled,
    hidden: opts.hidden
  }, ctx)

  filter.tag = FilterTag.Property
  filter.sources = opts.sources

  return filter
}

/**
 * Creates a synthesized pseudo `StatFilter` with empty UI source references.
 * @param opts - Pseudo stat metadata and optional roll/visibility overrides.
 * @param ctx - Active filter creation context.
 * @returns Configured pseudo `StatFilter`.
 */
export function noSourcePseudoToFilter (opts: {
  pseudo: Stat
  roll: StatRoll | undefined
  dp?: boolean
  disabled?: StatFilter['disabled']
  hidden?: StatFilter['hidden']
}, ctx: FiltersCreationContext): StatFilter {
  const filter = calculatedStatToFilter({
    stat: opts.pseudo,
    type: ModifierType.Pseudo,
    sources: [{
      modifier: {
        info: { type: ModifierType.Pseudo, tags: [] },
        stats: []
      },
      stat: {
        stat: opts.pseudo,
        translation: opts.pseudo.matchers[0],
        roll: (opts.roll)
          ? {
              dp: opts.dp ?? false,
              unscalable: false,
              ...opts.roll
            }
          : undefined
      },
      contributes: opts.roll
    }]
  }, ctx.searchInRange, ctx.item)

  filter.sources = []
  if (opts.disabled != null) filter.disabled = opts.disabled
  if (opts.hidden != null) filter.hidden = opts.hidden

  return filter
}
