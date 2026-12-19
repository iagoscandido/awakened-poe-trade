import { setProperty as propSet } from 'dot-prop'
import { pseudoStatByRef } from '@/assets/data'
import { ModifierType } from '@/parser/modifiers'
import type { IGameAdapter } from '@/games'
import type { FilterOrGroup, InternalTradeId } from '../filters/interfaces'
import { TOTAL_MODS_TEXT } from './constants'
import type { TradeRequest } from './types'

/**
 * Maps internal `item.*` stat filters into the corresponding official Trade API
 * filter sections (`armour_filters`/`equipment_filters`, `weapon_filters`, `map_filters`,
 * `heist_filters`, `misc_filters`) or count groups (`item.has_empty_modifier`).
 * @param stats - Active UI stat filters and groups.
 * @param query - Mutable trade request query object.
 * @param adapter - Active game adapter controlling PoE 1 / PoE 2 filter group names.
 */
export function applyInternalStatFilters (
  stats: FilterOrGroup[],
  query: TradeRequest['query'],
  adapter: IGameAdapter
): void {
  const { armourFilterGroup, weaponFilterGroup } = adapter

  for (const stat of stats) {
    if (stat.group || !stat.tradeId[0].startsWith('item.')) continue

    if (stat.tradeId[0] === 'item.has_empty_modifier') {
      const targetId = {
        CRAFTED_MODIFIERS: pseudoStatByRef(TOTAL_MODS_TEXT.CRAFTED_MODIFIERS[stat.option!.value])!.trade.ids[ModifierType.Pseudo][0],
        EMPTY_MODIFIERS: pseudoStatByRef(TOTAL_MODS_TEXT.EMPTY_MODIFIERS[stat.option!.value])!.trade.ids[ModifierType.Pseudo][0],
        TOTAL_MODIFIERS: pseudoStatByRef(TOTAL_MODS_TEXT.TOTAL_MODIFIERS[0])!.trade.ids[ModifierType.Pseudo][0]
      }

      query.stats.push({
        type: 'count',
        value: { min: 1, max: 1 },
        disabled: stat.disabled,
        filters: [
          { id: targetId.EMPTY_MODIFIERS, value: { min: 1, max: 1 }, disabled: stat.disabled },
          { id: targetId.CRAFTED_MODIFIERS, value: { min: 1, max: undefined }, disabled: stat.disabled }
        ]
      })

      query.stats.push({
        type: 'count',
        value: { min: 1, max: 1 },
        disabled: stat.disabled,
        filters: [
          { id: targetId.EMPTY_MODIFIERS, value: { min: 1, max: 1 }, disabled: stat.disabled },
          { id: targetId.TOTAL_MODIFIERS, value: { min: 6, max: undefined }, disabled: stat.disabled }
        ]
      })
    }

    if (stat.disabled) continue

    const input = stat.roll!
    const minNum = typeof input.min === 'number' ? input.min : undefined
    const maxNum = typeof input.max === 'number' ? input.max : undefined

    switch (stat.tradeId[0] as InternalTradeId) {
      case 'item.base_percentile':
        propSet(query.filters, `${armourFilterGroup}.filters.base_defence_percentile.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.base_defence_percentile.max`, maxNum)
        break
      case 'item.memory_strands':
        propSet(query.filters, 'misc_filters.filters.memory_level.min', minNum)
        propSet(query.filters, 'misc_filters.filters.memory_level.max', maxNum)
        break
      case 'item.armour':
        propSet(query.filters, `${armourFilterGroup}.filters.ar.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.ar.max`, maxNum)
        break
      case 'item.evasion_rating':
        propSet(query.filters, `${armourFilterGroup}.filters.ev.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.ev.max`, maxNum)
        break
      case 'item.energy_shield':
        propSet(query.filters, `${armourFilterGroup}.filters.es.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.es.max`, maxNum)
        break
      case 'item.ward':
        propSet(query.filters, `${armourFilterGroup}.filters.ward.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.ward.max`, maxNum)
        break
      case 'item.block':
        propSet(query.filters, `${armourFilterGroup}.filters.block.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.block.max`, maxNum)
        break
      case 'item.spirit':
        propSet(query.filters, `${armourFilterGroup}.filters.spirit.min`, minNum)
        propSet(query.filters, `${armourFilterGroup}.filters.spirit.max`, maxNum)
        break
      case 'item.total_dps':
        propSet(query.filters, `${weaponFilterGroup}.filters.dps.min`, minNum)
        propSet(query.filters, `${weaponFilterGroup}.filters.dps.max`, maxNum)
        break
      case 'item.physical_dps':
        propSet(query.filters, `${weaponFilterGroup}.filters.pdps.min`, minNum)
        propSet(query.filters, `${weaponFilterGroup}.filters.pdps.max`, maxNum)
        break
      case 'item.elemental_dps':
        propSet(query.filters, `${weaponFilterGroup}.filters.edps.min`, minNum)
        propSet(query.filters, `${weaponFilterGroup}.filters.edps.max`, maxNum)
        break
      case 'item.crit':
        propSet(query.filters, `${weaponFilterGroup}.filters.crit.min`, minNum)
        propSet(query.filters, `${weaponFilterGroup}.filters.crit.max`, maxNum)
        break
      case 'item.aps':
        propSet(query.filters, `${weaponFilterGroup}.filters.aps.min`, minNum)
        propSet(query.filters, `${weaponFilterGroup}.filters.aps.max`, maxNum)
        break
      case 'item.map_item_quantity':
        propSet(query.filters, 'map_filters.filters.map_iiq.min', minNum)
        propSet(query.filters, 'map_filters.filters.map_iiq.max', maxNum)
        break
      case 'item.map_atlas_drops':
        propSet(query.filters, 'map_filters.filters.map_bonus.min', minNum)
        propSet(query.filters, 'map_filters.filters.map_bonus.max', maxNum)
        break
      case 'item.map_item_rarity':
        propSet(query.filters, 'map_filters.filters.map_iir.min', minNum)
        propSet(query.filters, 'map_filters.filters.map_iir.max', maxNum)
        break
      case 'item.map_pack_size':
        propSet(query.filters, 'map_filters.filters.map_packsize.min', minNum)
        propSet(query.filters, 'map_filters.filters.map_packsize.max', maxNum)
        break
      case 'item.heist_job_agility':
        propSet(query.filters, 'heist_filters.filters.heist_agility.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_agility.max', maxNum)
        break
      case 'item.heist_job_bruteforce':
        propSet(query.filters, 'heist_filters.filters.heist_brute_force.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_brute_force.max', maxNum)
        break
      case 'item.heist_job_counterthaumaturgy':
        propSet(query.filters, 'heist_filters.filters.heist_counter_thaumaturgy.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_counter_thaumaturgy.max', maxNum)
        break
      case 'item.heist_job_deception':
        propSet(query.filters, 'heist_filters.filters.heist_deception.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_deception.max', maxNum)
        break
      case 'item.heist_job_demolition':
        propSet(query.filters, 'heist_filters.filters.heist_demolition.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_demolition.max', maxNum)
        break
      case 'item.heist_job_engineering':
        propSet(query.filters, 'heist_filters.filters.heist_engineering.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_engineering.max', maxNum)
        break
      case 'item.heist_job_lockpicking':
        propSet(query.filters, 'heist_filters.filters.heist_lockpicking.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_lockpicking.max', maxNum)
        break
      case 'item.heist_job_perception':
        propSet(query.filters, 'heist_filters.filters.heist_perception.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_perception.max', maxNum)
        break
      case 'item.heist_job_trapdisarmament':
        propSet(query.filters, 'heist_filters.filters.heist_trap_disarmament.min', minNum ?? 1)
        propSet(query.filters, 'heist_filters.filters.heist_trap_disarmament.max', maxNum)
        break
      case 'item.heist_target_priceless':
        propSet(query.filters, 'heist_filters.filters.heist_objective_value.option', 'priceless')
        break
      case 'item.heist_wings_revealed':
        propSet(query.filters, 'heist_filters.filters.heist_wings.min', minNum)
        propSet(query.filters, 'heist_filters.filters.heist_wings.max', maxNum)
        break
      case 'item.heist_wings_total':
        propSet(query.filters, 'heist_filters.filters.heist_max_wings.min', minNum)
        propSet(query.filters, 'heist_filters.filters.heist_max_wings.max', maxNum)
        break
      case 'item.chart_sulphur':
        propSet(query.filters, 'map_filters.filters.chart_sulphur.min', minNum)
        propSet(query.filters, 'map_filters.filters.chart_sulphur.max', maxNum)
        break
      case 'item.stored_experience':
        propSet(query.filters, 'misc_filters.filters.stored_experience.min', minNum !== undefined ? minNum * 1_000_000 : undefined)
        propSet(query.filters, 'misc_filters.filters.stored_experience.max', maxNum !== undefined ? maxNum * 1_000_000 : undefined)
        break
    }
  }
}
