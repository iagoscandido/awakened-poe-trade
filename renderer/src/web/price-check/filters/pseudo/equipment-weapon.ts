import { stat } from '@/assets/data'
import type { ParsedItem } from '@/parser'
import { calcPropBounds, propAt20Quality, QUALITY_STATS } from '@/parser/calc-q20'
import { ItemCategory } from '@/parser/meta'
import type { StatRoll } from '@/parser/modifiers'
import type { FiltersCreationContext } from '../create-stat-filters'
import { propToFilter, removeUsedStats } from './equipment-common'

export const WEAPON_STATS = new Set<string>([
  ...QUALITY_STATS.PHYSICAL_DAMAGE.flat,
  ...QUALITY_STATS.PHYSICAL_DAMAGE.incr,
  stat('#% increased Attack Speed'),
  stat('#% increased Critical Strike Chance'),

  // stat('Adds # to # Chaos Damage'),
  stat('Adds # to # Lightning Damage'),
  stat('Adds # to # Cold Damage'),
  stat('Adds # to # Fire Damage')
])

function isPdpsImportant (item: ParsedItem): boolean {
  switch (item.category) {
    case ItemCategory.OneHandedAxe:
    case ItemCategory.TwoHandedAxe:
    case ItemCategory.OneHandedSword:
    case ItemCategory.TwoHandedSword:
    case ItemCategory.Bow:
    case ItemCategory.Warstaff:
      return true
    default:
      return false
  }
}

/**
 * Adds q20-normalized DPS (total, elemental, physical), Attack Speed, and Critical Strike Chance
 * property filters and strips the underlying modifier stats already accounted for.
 * @param ctx - Mutable filter creation context.
 */
export function weaponProps (ctx: FiltersCreationContext): void {
  const { item } = ctx

  const attackSpeed = calcPropBounds(item.weaponAS ?? 0, { incr: ['#% increased Attack Speed'], flat: [] }, item)
  const physQ20 = propAt20Quality(item.weaponPHYSICAL ?? 0, QUALITY_STATS.PHYSICAL_DAMAGE, undefined, item)
  const pdpsQ20: StatRoll = {
    value: physQ20.roll.value * attackSpeed.roll.value,
    min: physQ20.roll.min * attackSpeed.roll.min,
    max: physQ20.roll.max * attackSpeed.roll.max
  }

  const eleDmg = calcPropBounds(item.weaponELEMENTAL ?? 0, {
    flat: ['Adds # to # Lightning Damage', 'Adds # to # Cold Damage', 'Adds # to # Fire Damage'],
    incr: []
  }, item)

  const edps: StatRoll = {
    value: eleDmg.roll.value * attackSpeed.roll.value,
    min: eleDmg.roll.min * attackSpeed.roll.min,
    max: eleDmg.roll.max * attackSpeed.roll.max
  }
  const dps: StatRoll = {
    value: pdpsQ20.value + edps.value,
    min: pdpsQ20.min + edps.min,
    max: pdpsQ20.max + edps.max
  }

  if (item.weaponELEMENTAL) {
    if (item.weaponPHYSICAL) {
      ctx.filters.push(propToFilter({
        ref: 'Total DPS: #',
        tradeId: 'item.total_dps',
        roll: dps,
        sources: [],
        disabled: false
      }, ctx))
    }

    ctx.filters.push(propToFilter({
      ref: 'Elemental DPS: #',
      tradeId: 'item.elemental_dps',
      roll: edps,
      sources: [],
      disabled: (edps.value / dps.value < 0.67),
      hidden: (edps.value / dps.value < 0.67) ? 'filters.hide_ele_dps' : undefined
    }, ctx))
  }

  if (item.weaponPHYSICAL) {
    ctx.filters.push(propToFilter({
      ref: 'Physical DPS: #',
      tradeId: 'item.physical_dps',
      roll: pdpsQ20,
      sources: [],
      disabled: !isPdpsImportant(item) || (pdpsQ20.value / dps.value < 0.67),
      hidden: (pdpsQ20.value / dps.value < 0.67) ? 'filters.hide_phys_dps' : undefined
    }, ctx))
  }

  ctx.filters.push(propToFilter({
    ref: 'Attacks per Second: #',
    tradeId: 'item.aps',
    roll: attackSpeed.roll,
    sources: attackSpeed.sources,
    dp: true,
    disabled: true
  }, ctx))

  if (item.weaponCRIT) {
    const critChance = calcPropBounds(item.weaponCRIT, { incr: ['#% increased Critical Strike Chance'], flat: [] }, item)

    ctx.filters.push(propToFilter({
      ref: 'Critical Strike Chance: #%',
      tradeId: 'item.crit',
      roll: critChance.roll,
      sources: critChance.sources,
      dp: true,
      disabled: true
    }, ctx))
  }

  if (
    item.weaponAS ||
    item.weaponCRIT ||
    item.weaponELEMENTAL ||
    item.weaponPHYSICAL
  ) {
    removeUsedStats(ctx, WEAPON_STATS)
  }
}
