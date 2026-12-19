import { pseudoStatByRef } from '@/assets/data'
import { matchesStatRef } from '@/games/poe2/filters'
import { ItemRarity } from '@/parser/ParsedItem'
import { ModifierType, type StatCalculated, type StatSource } from '@/parser/modifiers'
import { calculatedStatToFilter } from '../stat-filters/calculated-filter'
import type { FiltersCreationContext } from '../create-stat-filters'
import type { StatFilter } from '../interfaces'
import { PSEUDO_RULES, type IPseudoRule } from './rules'

/**
 * Aggregates compatible modifier sources into trade pseudo stat filters
 * according to `PSEUDO_RULES`, deduplicating elemental resistances and attributes.
 * @param ctx - Mutable filter creation context.
 */
export function filterPseudo (ctx: FiltersCreationContext): void {
  const filterByGroup = new Map<string, StatFilter[]>()

  const appliedRules: IPseudoRule[] = []

  rulesLoop:
  for (const rule of PSEUDO_RULES) {
    const sources = filterPseudoSources(ctx.statsByType, ({ stat }, source) => {
      const info = rule.stats.find(info => matchesStatRef(info.ref, stat.ref))
      if (!info) return null

      const multi = info.multiplier ?? 1
      return {
        ...source,
        contributes: {
          value: source.contributes!.value * multi,
          min: source.contributes!.min * multi,
          max: source.contributes!.max * multi
        }
      }
    })
    if (!sources.length) continue

    if (rule.stats.some(s => s.required)) {
      for (const stat of rule.stats) {
        if (stat.required && !sources.some(source => matchesStatRef(stat.ref, source.stat.stat.ref))) {
          continue rulesLoop
        }
      }
    }

    if (ctx.item.rarity === ItemRarity.Unique) {
      if (ctx.item.isCorrupted) {
        if (sources.length < 2) continue
      } else {
        const explicitSources = sources.filter(source => source.modifier.info.type === ModifierType.Explicit)
        if (explicitSources.length < 2) continue
      }
    }

    const pseudoStat = pseudoStatByRef(rule.pseudo)
    if (!pseudoStat) continue

    const filter = calculatedStatToFilter({
      stat: pseudoStat,
      type: ModifierType.Pseudo,
      sources
    }, ctx.searchInRange, ctx.item)

    filter.disabled = rule.disabled ?? true

    if (rule.mutate) {
      rule.mutate(filter)
    }

    ctx.filters.push(filter)
    appliedRules.push(rule)

    if (rule.replaces && filterByGroup.has(rule.replaces)) {
      const replacedFilters = filterByGroup.get(rule.replaces)!
      ctx.filters = ctx.filters.filter(filter => !replacedFilters.includes(filter))
    }

    if (rule.group) {
      if (filterByGroup.has(rule.group)) {
        filterByGroup.get(rule.group)!.push(filter)
      } else {
        filterByGroup.set(rule.group, [filter])
      }
    }
  }

  ctx.statsByType = ctx.statsByType.filter(m =>
    !appliedRules.some(rule => rule.stats.some(({ ref, keep }) =>
      m.stat.ref === ref && (!keep || ctx.item.rarity !== ItemRarity.Unique))))

  if (filterByGroup.has('to_x_ele_res')) {
    const resFilters = filterByGroup.get('to_x_ele_res')!

    resFilters.sort((a, b) => b.roll!.value - a.roll!.value)
    const maxFilter = (resFilters[0]?.roll?.value === resFilters[1]?.roll?.value)
      ? undefined
      : resFilters[0]

    if (maxFilter) {
      maxFilter.hidden = 'filters.hide_ele_res'
    }

    ctx.filters = ctx.filters.filter(filter => !resFilters.includes(filter) || filter === maxFilter)
  }

  if (filterByGroup.has('to_x_attr')) {
    const attrFilters = filterByGroup.get('to_x_attr')!
    attrFilters.sort((a, b) => b.roll!.value - a.roll!.value)
    if (attrFilters.length === 3) {
      const toAll = filterByGroup.get('to_all_attrs')
      if (attrFilters.every(f => f.roll!.value === attrFilters[0].roll!.value) && toAll != null) {
        ctx.filters = ctx.filters.filter(filter => !attrFilters.includes(filter))
      } else {
        if (toAll != null) {
          ctx.filters = ctx.filters.filter(filter => !toAll.includes(filter))
        }

        if (attrFilters[2].roll!.value / attrFilters[0].roll!.value < 0.3) {
          if (attrFilters[1].roll!.value === attrFilters[2].roll!.value) {
            attrFilters[1].hidden = 'hide_attr_same_2nd_n_3rd'
            attrFilters[2].hidden = 'hide_attr_same_2nd_n_3rd'
          } else {
            attrFilters[2].hidden = 'hide_attr_smallest_total'
          }
        }
      }
    }
  }
}

function filterPseudoSources (
  stats: StatCalculated[],
  mapFn: (calc: StatCalculated, source: StatSource) => StatSource | null
): StatSource[] {
  const out: StatSource[] = []
  for (const calc of stats) {
    for (const source of calc.sources) {
      const result = mapFn(calc, source)
      if (result) {
        out.push(result)
      }
    }
  }
  return out
}
