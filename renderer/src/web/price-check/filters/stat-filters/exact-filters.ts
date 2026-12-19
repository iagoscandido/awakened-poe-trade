import { ItemCategory, ItemRarity, type ParsedItem } from '@/parser'
import { ModifierMechanic, ModifierType, type StatCalculated } from '@/parser/modifiers'
import { FilterTag, type StatFilter } from '../interfaces'
import { applyRules as applyAtzoatlRules } from '../pseudo/atzoatl-rules'
import { applyFlaskHybridMod } from '../pseudo/flasks'
import { applyHeistRules } from '../pseudo/heist'
import { filterBasePercentile, filterMemoryStrands, filterStoredExperience } from '../pseudo/item-property'
import { chartProps, mapProps, valdoBadMods } from '../pseudo/maps'
import { applyRules as applyMirroredTabletRules } from '../pseudo/reflection-rules'
import type { FiltersCreationContext } from '../create-stat-filters'
import { calculatedStatToFilter } from './calculated-filter'
import { enableAllFilters, enableGoodRolledFilters } from './defaults'
import { applyClusterJewelRules, applyFlaskRules } from './special-rules'

/**
 * Builds stat filters for exact/base-item/bulk presets (maps, heist, flasks, cluster jewels,
 * chronicles, tablets, idols, and magic items).
 * @param item - Parsed source item.
 * @param statsByType - Aggregated modifiers from the parser.
 * @param opts - Search range and preset mode options.
 * @returns List of stat filters for the exact preset.
 */
export function createExactStatFilters (
  item: ParsedItem,
  statsByType: StatCalculated[],
  opts: { searchStatRange: number, mode?: 'props' | 'bulk' }
): StatFilter[] {
  if (
    item.info.area?.blighted ||
    item.category === ItemCategory.Invitation
  ) return []

  const keepByType = [ModifierType.Pseudo, ModifierType.Fractured, ModifierType.Enchant, ModifierType.Necropolis, ModifierType.Imbued]

  if (
    !item.influences.length &&
    !item.isFractured &&
    item.category !== ItemCategory.Tincture &&
    item.category !== ItemCategory.Idol &&
    item.category !== ItemCategory.Chart
  ) {
    keepByType.push(ModifierType.Implicit)
  }

  if (item.rarity === ItemRarity.Magic && (
    item.category !== ItemCategory.ClusterJewel &&
    item.category !== ItemCategory.Map &&
    item.category !== ItemCategory.HeistContract &&
    item.category !== ItemCategory.HeistBlueprint &&
    item.category !== ItemCategory.Chart &&
    item.category !== ItemCategory.Sentinel
  )) {
    keepByType.push(ModifierType.Explicit)
  } else if (item.rarity === ItemRarity.Rare && item.category === ItemCategory.Idol) {
    keepByType.push(ModifierType.Explicit)
  }

  if (item.category === ItemCategory.Flask) {
    keepByType.push(ModifierType.Crafted)
  }

  const ctx: FiltersCreationContext = {
    item,
    searchInRange: (opts.mode !== 'props')
      ? Math.min(2, opts.searchStatRange)
      : opts.searchStatRange,
    filters: [],
    groups: [],
    statsByType: statsByType.filter(calc =>
      keepByType.includes(calc.type) ||
      calc.sources.some(({ modifier }) => modifier.info.mechanic === ModifierMechanic.RareOnly))
  }

  filterBasePercentile(ctx)
  filterMemoryStrands(ctx)
  filterStoredExperience(ctx)
  mapProps(opts.mode === 'bulk', ctx)
  chartProps(opts.mode === 'bulk', ctx)
  valdoBadMods(ctx)

  ctx.filters.push(
    ...ctx.statsByType.map(mod => calculatedStatToFilter(mod, ctx.searchInRange, item))
  )

  if (item.info.refName === 'Chronicle of Atzoatl') {
    applyAtzoatlRules(ctx.filters)
    return ctx.filters
  }
  if (item.info.refName === 'Mirrored Tablet') {
    applyMirroredTabletRules(ctx.filters)
    return ctx.filters
  }

  for (const filter of ctx.filters) {
    if (filter.not) continue

    filter.hidden = undefined

    if (filter.tag === FilterTag.Explicit) {
      filter.disabled = !filter.sources.some(source =>
        source.modifier.info.tier != null &&
        source.modifier.info.tier <= 2
      )
    } else if (filter.tag !== FilterTag.Property && filter.tag !== FilterTag.Pseudo) {
      filter.disabled = false
    }

    if (filter.statRef === '# uses remaining') {
      filter.roll!.min = filter.roll!.value
      filter.roll!.default.min = filter.roll!.value
      filter.roll!.default.max = filter.roll!.value
    }
  }

  if (item.category === ItemCategory.ClusterJewel) {
    applyClusterJewelRules(ctx.filters, true)
  } if (
    item.category === ItemCategory.HeistContract ||
    item.category === ItemCategory.HeistBlueprint
  ) {
    applyHeistRules(ctx)
  } else if (item.category === ItemCategory.Flask) {
    applyFlaskRules(ctx.filters)
    applyFlaskHybridMod(ctx)
  } else if (
    item.category === ItemCategory.MemoryLine ||
    item.category === ItemCategory.SanctumRelic ||
    item.category === ItemCategory.Charm
  ) {
    enableAllFilters(ctx.filters)
  } else if (item.category === ItemCategory.Idol) {
    enableGoodRolledFilters(ctx.filters, 0.66)
  }

  return ctx.filters
}
