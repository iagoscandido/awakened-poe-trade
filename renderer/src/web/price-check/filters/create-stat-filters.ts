import { ItemRarity, type ParsedItem } from '@/parser'
import { ModifierType, type StatCalculated } from '@/parser/modifiers'
import { AppConfig } from '@/web/Config'
import { getGameAdapter, type IGameAdapter } from '@/games'
import type { FilterGroup, FilterOrGroup, StatFilter } from './interfaces'
import { filterPseudo } from './pseudo'
import { filterBasePercentile, filterEquipmentProps, filterMemoryStrands } from './pseudo/item-property'
import { filterTimelessJewelKeystones } from './pseudo/timeless-jewel'
import { calculatedStatToFilter } from './stat-filters/calculated-filter'
import { createExactStatFilters } from './stat-filters/exact-filters'
import { finalFilterTweaks } from './stat-filters/final-tweaks'

export { calculatedStatToFilter, createExactStatFilters }

export interface FiltersCreationContext {
  readonly item: ParsedItem
  readonly searchInRange: number
  filters: StatFilter[]
  groups: FilterGroup[]
  statsByType: StatCalculated[]
}

/**
 * Builds interactive UI stat filters and filter groups for the main price-check preset.
 * @param item - Parsed source item.
 * @param opts - Search range options.
 * @param adapter - Optional game adapter override (defaults to active `AppConfig().game`).
 * @returns Combined list of stat filters and logical filter groups.
 */
export function initUiModFilters (
  item: ParsedItem,
  opts: {
    searchStatRange: number
  },
  adapter: IGameAdapter = getGameAdapter(AppConfig().game)
): FilterOrGroup[] {
  const ctx: FiltersCreationContext = {
    item,
    filters: [],
    groups: [],
    searchInRange: (item.rarity === ItemRarity.Normal) ? 100 : opts.searchStatRange,
    statsByType: item.statsByType.map(calc => {
      if (calc.type === ModifierType.Fractured && calc.stat.trade.ids[ModifierType.Explicit]) {
        return { ...calc, type: ModifierType.Explicit }
      } else {
        return calc
      }
    })
  }

  filterEquipmentProps(ctx)
  if (item.rarity === ItemRarity.Unique) {
    filterBasePercentile(ctx)
  }
  filterMemoryStrands(ctx, 'hide_memory_strands')
  if (item.info.refName !== 'Split Personality') {
    filterPseudo(ctx)
  }
  if (item.uniqueBase?.refName === 'Timeless Jewel') {
    filterTimelessJewelKeystones(ctx)
  }

  if (!item.isCorrupted && !item.isMirrored) {
    ctx.statsByType = ctx.statsByType.filter(mod => mod.type !== ModifierType.Fractured)
    ctx.statsByType.push(...item.statsByType.filter(mod => mod.type === ModifierType.Fractured))
  }

  if (item.isVeiled) {
    ctx.statsByType = ctx.statsByType.filter(mod => mod.type !== ModifierType.Veiled)
  }

  ctx.filters.push(
    ...ctx.statsByType.map(mod => calculatedStatToFilter(mod, ctx.searchInRange, item))
  )

  if (item.isVeiled) {
    ctx.filters.forEach(filter => { filter.disabled = true })
  }

  finalFilterTweaks(ctx, adapter)

  return [...ctx.filters, ...ctx.groups]
}
