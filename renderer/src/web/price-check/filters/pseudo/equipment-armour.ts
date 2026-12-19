import { stat } from '@/assets/data'
import type { ParsedItem } from '@/parser'
import { calcPropBounds, propAt20Quality, QUALITY_STATS } from '@/parser/calc-q20'
import type { FiltersCreationContext } from '../create-stat-filters'
import { propToFilter, removeUsedStats } from './equipment-common'

const BLOCK_STATS = {
  flat: [stat('+#% Chance to Block')],
  incr: [stat('#% increased Chance to Block')]
}

const ARMOUR_STATS = new Set<string>([
  ...QUALITY_STATS.ARMOUR.flat,
  ...QUALITY_STATS.EVASION.flat,
  ...QUALITY_STATS.ENERGY_SHIELD.flat,
  ...QUALITY_STATS.WARD.flat,
  ...QUALITY_STATS.ARMOUR.incr,
  ...QUALITY_STATS.EVASION.incr,
  ...QUALITY_STATS.ENERGY_SHIELD.incr,
  ...QUALITY_STATS.WARD.incr,
  ...BLOCK_STATS.flat,
  ...BLOCK_STATS.incr
])

function isSingleAttrArmour (item: ParsedItem): boolean {
  return [
    item.armourAR,
    item.armourEV,
    item.armourES,
    item.armourWARD
  ].filter(value => value != null).length === 1
}

/**
 * Adds q20-normalized Armour, Evasion, Energy Shield, Ward, and Block property filters
 * and strips the underlying modifier stats already accounted for.
 * @param ctx - Mutable filter creation context.
 */
export function armourProps (ctx: FiltersCreationContext): void {
  const { item } = ctx
  const baseInfo = item.uniqueBase ?? item.info

  if (item.armourAR) {
    const totalQ20 = propAt20Quality(item.armourAR, QUALITY_STATS.ARMOUR, baseInfo.armour?.ar, item)

    ctx.filters.push(propToFilter({
      ref: 'Armour: #',
      tradeId: 'item.armour',
      roll: totalQ20.roll,
      sources: totalQ20.sources,
      disabled: !isSingleAttrArmour(item)
    }, ctx))
  }

  if (item.armourEV) {
    const totalQ20 = propAt20Quality(item.armourEV, QUALITY_STATS.EVASION, baseInfo.armour?.ev, item)

    ctx.filters.push(propToFilter({
      ref: 'Evasion Rating: #',
      tradeId: 'item.evasion_rating',
      roll: totalQ20.roll,
      sources: totalQ20.sources,
      disabled: !isSingleAttrArmour(item)
    }, ctx))
  }

  if (item.armourES) {
    const totalQ20 = propAt20Quality(item.armourES, QUALITY_STATS.ENERGY_SHIELD, baseInfo.armour?.es, item)

    ctx.filters.push(propToFilter({
      ref: 'Energy Shield: #',
      tradeId: 'item.energy_shield',
      roll: totalQ20.roll,
      sources: totalQ20.sources,
      disabled: !isSingleAttrArmour(item)
    }, ctx))
  }

  if (item.armourWARD) {
    const totalQ20 = propAt20Quality(item.armourWARD, QUALITY_STATS.WARD, baseInfo.armour?.ward, item)

    ctx.filters.push(propToFilter({
      ref: 'Ward: #',
      tradeId: 'item.ward',
      roll: totalQ20.roll,
      sources: totalQ20.sources,
      disabled: !isSingleAttrArmour(item)
    }, ctx))
  }

  if (item.armourBLOCK) {
    const block = calcPropBounds(item.armourBLOCK, BLOCK_STATS, item)

    ctx.filters.push(propToFilter({
      ref: 'Block: #%',
      tradeId: 'item.block',
      roll: block.roll,
      sources: block.sources,
      disabled: true
    }, ctx))
  }

  if (
    item.armourAR ||
    item.armourEV ||
    item.armourES ||
    item.armourWARD ||
    item.armourBLOCK
  ) {
    removeUsedStats(ctx, ARMOUR_STATS)
  }
}
