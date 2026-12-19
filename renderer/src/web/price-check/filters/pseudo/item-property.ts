import { ARMOUR, WEAPON } from '@/parser/meta'
import type { FiltersCreationContext } from '../create-stat-filters'
import { armourProps } from './equipment-armour'
import { BASE_PCTL_AFFECTED_IDS, noSourcePseudoToFilter, propToFilter } from './equipment-common'
import { WEAPON_STATS, weaponProps } from './equipment-weapon'

export { BASE_PCTL_AFFECTED_IDS, WEAPON_STATS, propToFilter, noSourcePseudoToFilter }

/**
 * Adds synthesized armour, weapon, and spirit property filters for the parsed item.
 * @param ctx - Mutable filter creation context.
 */
export function filterEquipmentProps (ctx: FiltersCreationContext): void {
  if (ARMOUR.has(ctx.item.category!)) {
    armourProps(ctx)
  }
  if (WEAPON.has(ctx.item.category!)) {
    weaponProps(ctx)
  }
  if (ctx.item.spirit) {
    ctx.filters.push(propToFilter({
      ref: 'Spirit: #',
      tradeId: 'item.spirit',
      roll: { value: ctx.item.spirit, min: ctx.item.spirit, max: ctx.item.spirit },
      sources: [],
      disabled: true
    }, ctx))
  }
}

/**
 * Adds a `Base Percentile` property filter when present on the parsed item.
 * @param ctx - Mutable filter creation context.
 */
export function filterBasePercentile (ctx: FiltersCreationContext): void {
  if (ctx.item.basePercentile != null) {
    ctx.filters.push(propToFilter({
      ref: 'Base Percentile: #%',
      tradeId: 'item.base_percentile',
      roll: { min: 0, max: 100, value: ctx.item.basePercentile },
      sources: [],
      disabled: (ctx.item.basePercentile < 50)
    }, ctx))
  }
}

/**
 * Adds a `Memory Strands` property filter when present on the parsed item.
 * @param ctx - Mutable filter creation context.
 * @param hidden - Optional hidden reason translation key.
 */
export function filterMemoryStrands (ctx: FiltersCreationContext, hidden?: string): void {
  if (ctx.item.memoryStrands != null) {
    ctx.filters.push(propToFilter({
      ref: 'Memory Strands: #',
      tradeId: 'item.memory_strands',
      roll: { min: 0, max: 100, value: ctx.item.memoryStrands },
      sources: [],
      disabled: (ctx.item.memoryStrands < 60 || hidden !== undefined),
      hidden
    }, ctx))
  }
}

/**
 * Adds a `Stored Experience` property filter (normalized to millions) when present.
 * @param ctx - Mutable filter creation context.
 */
export function filterStoredExperience (ctx: FiltersCreationContext): void {
  if (ctx.item.storedExperience != null) {
    ctx.filters.push(propToFilter({
      ref: 'Stored Experience: # (millions)',
      tradeId: 'item.stored_experience',
      roll: { min: 0, max: Number.MAX_SAFE_INTEGER, value: ctx.item.storedExperience / 1_000_000 },
      disabled: false,
      sources: []
    }, ctx))
  }
}
