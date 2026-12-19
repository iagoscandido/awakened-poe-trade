import { ItemCategory, ItemRarity } from '@/parser'
import { ModifierType } from '@/parser/modifiers'
import { QUALITY_CHANGING_ENCHANT } from '@/parser/calc-q20'
import type { IGameAdapter } from '@/games'
import { FilterTag } from '../interfaces'
import { applyAnointmentRules } from '../pseudo/anointments'
import { applyFlaskHybridMod } from '../pseudo/flasks'
import { BASE_PCTL_AFFECTED_IDS } from '../pseudo/equipment-common'
import type { FiltersCreationContext } from '../create-stat-filters'
import { enableAllFilters } from './defaults'
import { applyClusterJewelRules, applyFlaskRules, showHasEmptyModifier } from './special-rules'
import { hideNotVariableStat } from './visibility-rules'

/**
 * Applies post-processing rules across built UI stat filters (cluster jewels, flasks,
 * empty modifier pseudo filter, anointment rules, visibility flags, and unique fallbacks).
 * @param ctx - Mutable filter creation context.
 * @param adapter - Active game adapter controlling PoE 1 / PoE 2 hide flags.
 */
export function finalFilterTweaks (ctx: FiltersCreationContext, adapter: IGameAdapter): void {
  const { item } = ctx

  if (item.category === ItemCategory.ClusterJewel && item.rarity !== ItemRarity.Unique) {
    applyClusterJewelRules(ctx.filters, false)
  } else if (item.category === ItemCategory.Flask) {
    applyFlaskRules(ctx.filters)
    applyFlaskHybridMod(ctx)
  }

  const hasEmptyModifier = showHasEmptyModifier(ctx)
  if (hasEmptyModifier !== false) {
    ctx.filters.push({
      tradeId: ['item.has_empty_modifier'],
      text: '1 Empty or Crafted Modifier',
      statRef: '1 Empty or Crafted Modifier',
      disabled: true,
      hidden: 'filters.hide_empty_mod',
      tag: FilterTag.Pseudo,
      sources: [],
      option: {
        value: hasEmptyModifier
      }
    })
  }

  if (item.category === ItemCategory.Amulet || item.category === ItemCategory.Ring) {
    applyAnointmentRules(ctx.filters, ctx.item)
  }

  for (const filter of ctx.filters) {
    hideNotVariableStat(filter, item, adapter)

    if (filter.tag === FilterTag.Enchant) {
      if (QUALITY_CHANGING_ENCHANT.includes(filter.statRef)) {
        filter.hidden = 'hide_enchant_meta_stat'
      }
    } else if (filter.tag === FilterTag.Fractured) {
      const mod = ctx.item.statsByType.find(mod => mod.stat.ref === filter.statRef)!
      if (mod.stat.trade.ids[ModifierType.Explicit]) {
        // hide only if fractured mod has corresponding explicit variant
        filter.hidden = 'filters.hide_for_crafting'
      }
    } else if (filter.sources[0]?.stat.stat.jewelleryQuality) {
      filter.hidden = 'hide_jewellery_quality'
    } else if (filter.tag === FilterTag.Implicit) {
      if (item.rarity === ItemRarity.Unique && !item.isCorrupted && item.category !== ItemCategory.Jewel) {
        // hide not Corrupted, Vestigial implicits etc., that were not consumed by pseudo stats
        if (adapter.shouldHideUniqueBaseImplicits) {
          filter.hidden = 'hide_unique_base_implicit'
        }
        filter.disabled = true
      }
    } else if (
      filter.tag === FilterTag.Foulborn ||
      filter.tag === FilterTag.Vestigial ||
      filter.tag === FilterTag.Variant
    ) {
      filter.disabled = false
    }
  }

  const basePercentile = ctx.filters.find(fitler => fitler.tradeId[0] === 'item.base_percentile')
  if (basePercentile && item.rarity === ItemRarity.Unique) {
    const hasVisibleArmourProp = ctx.filters.some(filter =>
      BASE_PCTL_AFFECTED_IDS.includes(filter.tradeId[0]) &&
      !filter.hidden)
    if (hasVisibleArmourProp) {
      basePercentile.hidden = 'hide_redundant'
      basePercentile.disabled = true
    }
  }

  if (item.rarity === ItemRarity.Unique) {
    const countVisible = ctx.filters.reduce((cnt, filter) => filter.hidden ? cnt : cnt + 1, 0)
    if (countVisible <= 3) {
      enableAllFilters(ctx.filters)
    }
  }
}
