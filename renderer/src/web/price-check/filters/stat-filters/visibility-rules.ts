import { ItemRarity, type ParsedItem } from '@/parser'
import { JEWELLERY } from '@/parser/meta'
import { getPropQuality } from '@/parser/calc-q20'
import type { IGameAdapter } from '@/games'
import { FilterTag, type StatFilter } from '../interfaces'
import { BASE_PCTL_AFFECTED_IDS } from '../pseudo/equipment-common'

/**
 * Disables (and hides when enabled by the active game adapter) non-variable
 * stats on Unique items while preserving catalyst-scaled, corrupted, and foulborn rules.
 * @param filter - Mutable stat filter entry.
 * @param item - Parsed source item.
 * @param adapter - Active game adapter controlling `shouldHideFixedStats`.
 */
export function hideNotVariableStat (
  filter: StatFilter,
  item: ParsedItem,
  adapter: IGameAdapter
): void {
  if (item.rarity !== ItemRarity.Unique || (
    filter.tag !== FilterTag.Explicit &&
    filter.tag !== FilterTag.Property
  )) return

  // always show stat increased by Catalyst
  if (item.quality && JEWELLERY.has(item.category!) &&
    filter.sources.some(source =>
      source.modifier.info.rollIncr &&
      source.stat.roll && !source.stat.roll.unscalable)
  ) return

  // always show scalable stat on corrupted item
  const hasRollAndScalable = filter.sources.some(source => source.stat.roll && !source.stat.roll.unscalable)
  if (item.isCorrupted && hasRollAndScalable) {
    const isVvoCorrupted = item.newMods.some(mod => mod.stats.some(stat => stat.roll?.generation === 'volatile'))
    if (!isVvoCorrupted) {
      // some stat not being reduced compared to other VVO corrupted items can be important
      filter.disabled = false
    }
    return
  }

  if (!filter.roll) {
    if (adapter.shouldHideFixedStats) {
      filter.hidden = 'filters.hide_const_roll'
    }
    filter.disabled = true
  } else if (!filter.roll.bounds) {
    filter.roll.min = undefined
    filter.roll.max = undefined
    if (adapter.shouldHideFixedStats) {
      filter.hidden = 'filters.hide_const_roll'
    }
    filter.disabled = true
  } else if (
    BASE_PCTL_AFFECTED_IDS.includes(filter.tradeId[0]) &&
    filter.sources.every(source => source.stat.roll?.min === source.stat.roll?.max) &&
    getPropQuality(item) < 21
  ) {
    filter.roll.min = undefined
    filter.roll.max = undefined
    if (adapter.shouldHideFixedStats) {
      filter.hidden = 'hide_variable_by_base_percentile_only'
    }
    filter.disabled = true
  }

  if (item.isFoulborn && filter.tag === FilterTag.Explicit) {
    // some mod not being replaced with foulborn one can be important
    filter.disabled = false
  }
}
