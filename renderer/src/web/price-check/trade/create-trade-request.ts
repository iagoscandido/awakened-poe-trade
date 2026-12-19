import { setProperty as propSet } from 'dot-prop'
import { STAT_BY_REF_V2, pseudoStatByRef } from '@/assets/data'
import { ModifierType } from '@/parser/modifiers'
import { AppConfig } from '@/web/Config'
import { getGameAdapter, type IGameAdapter } from '@/games'
import {
  FilterTag,
  INTERNAL_TRADE_IDS,
  type FilterOrGroup,
  type ItemFilters,
  type StatFilter
} from '../filters/interfaces'
import { CATEGORY_TO_TRADE_ID, INFLUENCE_PSEUDO_TEXT } from './constants'
import { applyInternalStatFilters } from './internal-stat-filters'
import { appendMercenaryStatGroup } from './mercenary-query'
import { appendAndFilter, everyTradeIdToQuery, nameToQuery } from './query-helpers'
import type { NoUiStatFilter, TradeRequest, TradeStatGroup } from './types'

function applyTradeMetaFilters (filters: ItemFilters, query: TradeRequest['query'], adapter: IGameAdapter): void {
  if (filters.trade.currency && adapter.shouldSendCurrencyOption(filters.trade.currency)) {
    propSet(query.filters, 'trade_filters.filters.price.option', filters.trade.currency)
  }

  if (
    filters.trade.collapseListings === 'api' &&
    (filters.trade.offline || !filters.trade.merchantOnly || filters.trade.collapseMerchant)
  ) {
    propSet(query.filters, 'trade_filters.filters.collapse.option', String(true))
  }

  if (filters.trade.listed) {
    propSet(query.filters, 'trade_filters.filters.indexed.option', filters.trade.listed)
  }
}

function applyIdentityAndTypeFilters (filters: ItemFilters, query: TradeRequest['query']): void {
  let activeSearch = (filters.searchRelaxed && !filters.searchRelaxed.disabled)
    ? filters.searchRelaxed
    : filters.searchExact
  if (activeSearch.sub && !activeSearch.sub.disabled) {
    activeSearch = activeSearch.sub
  }

  if (activeSearch.nameTrade) {
    query.name = nameToQuery(activeSearch.nameTrade, activeSearch.discriminatorTrade)
  } else if (activeSearch.name) {
    query.name = nameToQuery(activeSearch.name, activeSearch.discriminatorTrade)
  }

  if (activeSearch.baseTypeTrade) {
    query.type = nameToQuery(activeSearch.baseTypeTrade, activeSearch.discriminatorTrade)
  } else if (activeSearch.baseType) {
    query.type = nameToQuery(activeSearch.baseType, activeSearch.discriminatorTrade)
  }

  if (filters.foil && !filters.foil.disabled) {
    propSet(query.filters, 'type_filters.filters.rarity.option', 'uniquefoil')
  } else if (filters.rarity) {
    propSet(query.filters, 'type_filters.filters.rarity.option', (filters.rarity.disabled) ? 'nonunique' : filters.rarity.value)
  }

  if (activeSearch.category) {
    const id = CATEGORY_TO_TRADE_ID.get(activeSearch.category)
    if (id) {
      propSet(query.filters, 'type_filters.filters.category.option', id)
    } else {
      throw new Error(`Invalid category: ${activeSearch.category}`)
    }
  }
}

function applyScalarMiscAndMapFilters (filters: ItemFilters, query: TradeRequest['query'], adapter: IGameAdapter): void {
  if (filters.corrupted?.value === false || filters.corrupted?.exact) {
    propSet(query.filters, 'misc_filters.filters.corrupted.option', String(filters.corrupted.value))
  }
  if (filters.corrupted?.value === true && filters.corrupted.twice === false) {
    propSet(query.filters, 'misc_filters.filters.twice_corrupted.option', String(filters.corrupted.twice))
  }
  if (filters.fractured?.value === false) {
    propSet(query.filters, 'misc_filters.filters.fractured_item.option', String(false))
  }
  if (filters.imbuedGem?.disabled) {
    propSet(query.filters, 'misc_filters.filters.gem_imbued.option', String(false))
  }
  if (filters.split?.disabled && adapter.supportsSplitFilter) {
    propSet(query.filters, 'misc_filters.filters.split.option', String(false))
  }
  if (filters.foulborn?.value === false) {
    propSet(query.filters, 'misc_filters.filters.foulborn_item.option', String(false))
  }
  if (filters.vestigial?.value === false) {
    propSet(query.filters, 'misc_filters.filters.vestigial.option', String(false))
  }
  if (filters.mirrored?.disabled) {
    propSet(query.filters, 'misc_filters.filters.mirrored.option', String(false))
  }
  if (filters.notCatalysed && !filters.notCatalysed.disabled) {
    propSet(query.filters, `${adapter.ilvlAndQualityFilterGroup}.filters.quality.max`, 0)
  }

  if (filters.gemLevel && !filters.gemLevel.disabled) {
    propSet(query.filters, 'misc_filters.filters.gem_level.min', filters.gemLevel.value)
  }

  if (filters.quality && !filters.quality.disabled) {
    propSet(query.filters, `${adapter.ilvlAndQualityFilterGroup}.filters.quality.min`, filters.quality.value)
  }

  if (filters.itemLevel && !filters.itemLevel.disabled) {
    propSet(query.filters, `${adapter.ilvlAndQualityFilterGroup}.filters.ilvl.min`, filters.itemLevel.value)
    if (filters.itemLevel.max) {
      propSet(query.filters, `${adapter.ilvlAndQualityFilterGroup}.filters.ilvl.max`, filters.itemLevel.max)
    }
  }

  if (filters.stackSize && !filters.stackSize.disabled) {
    propSet(query.filters, 'misc_filters.filters.stack_size.min', filters.stackSize.value)
  }

  if (filters.linkedSockets && !filters.linkedSockets.disabled) {
    propSet(query.filters, 'socket_filters.filters.links.min', filters.linkedSockets.value)
  }

  if (filters.whiteSockets && !filters.whiteSockets.disabled) {
    propSet(query.filters, 'socket_filters.filters.sockets.w', filters.whiteSockets.value)
  }

  if (filters.mapTier && !filters.mapTier.disabled) {
    propSet(query.filters, 'map_filters.filters.map_tier.min', filters.mapTier.value)
    propSet(query.filters, 'map_filters.filters.map_tier.max', filters.mapTier.value)
  }

  if (filters.mapBlighted && adapter.supportsBlightedMaps) {
    if (filters.mapBlighted.value === 'Blighted') {
      propSet(query.filters, 'map_filters.filters.map_blighted.option', String(true))
    } else if (filters.mapBlighted.value === 'Blight-ravaged') {
      propSet(query.filters, 'map_filters.filters.map_uberblighted.option', String(true))
    } else if (filters.mapBlighted.value === false) {
      propSet(query.filters, 'map_filters.filters.map_blighted.option', String(false))
      propSet(query.filters, 'map_filters.filters.map_uberblighted.option', String(false))
    }
  }

  if (filters.mapCompletionReward) {
    propSet(query.filters, 'map_filters.filters.map_completion_reward.option', filters.mapCompletionReward.nameTrade)
  }

  if (filters.unidentified && !filters.unidentified.disabled) {
    propSet(query.filters, 'misc_filters.filters.identified.option', String(false))
  }

  if (filters.areaLevel && !filters.areaLevel.disabled) {
    propSet(query.filters, `${adapter.areaLevelFilterGroup}.filters.area_level.min`, filters.areaLevel.value)
    if (filters.areaLevel.max) {
      propSet(query.filters, `${adapter.areaLevelFilterGroup}.filters.area_level.max`, filters.areaLevel.max)
    }
  }

  if (filters.sentinelCharge && !filters.sentinelCharge.disabled) {
    propSet(query.filters, 'sentinel_filters.filters.sentinel_durability.min', filters.sentinelCharge.value)
  }
}

function applyStatGroups (filters: ItemFilters, stats: FilterOrGroup[], query: TradeRequest['query']): void {
  const normalizedStats = stats.map(stat => {
    if (!stat.group && stat.tag === FilterTag.MercenaryPrimary) {
      return { ...stat, disabled: false }
    }
    return stat
  })

  const realStats: NoUiStatFilter[] = normalizedStats.filter((stat): stat is StatFilter =>
    !stat.group &&
    !INTERNAL_TRADE_IDS.includes(stat.tradeId[0]))

  if (filters.veiled) {
    for (const statRef of filters.veiled.statRefs) {
      const statOrGroup = STAT_BY_REF_V2(statRef)!
      const dbStats = ('stats' in statOrGroup) ? statOrGroup.stats : [statOrGroup]
      realStats.push({
        disabled: filters.veiled.disabled,
        tradeId: dbStats
          .filter(dbStat => ModifierType.Veiled in dbStat.trade.ids)
          .map(dbStat => dbStat.trade.ids[ModifierType.Veiled][0])
      })
    }
  }

  if (filters.influences) {
    for (const influence of filters.influences) {
      realStats.push({
        disabled: influence.disabled,
        tradeId: pseudoStatByRef(INFLUENCE_PSEUDO_TEXT[influence.value])!.trade.ids[ModifierType.Pseudo]
      })
    }
  }

  const qAnd = query.stats[0]
  const qNot: TradeStatGroup = {
    type: 'not',
    filters: []
  }

  for (const group of normalizedStats) {
    if (group.group === 'not') {
      query.stats.push({
        type: 'not',
        disabled: group.meta.disabled,
        filters: group.stats.flatMap(stat => everyTradeIdToQuery(stat))
      })
    } else if (group.group === 'one') {
      query.stats.push({
        type: 'count',
        value: { min: 1 },
        disabled: group.meta.disabled || group.stats.every(stat => stat.disabled),
        filters: group.stats.flatMap(stat => everyTradeIdToQuery(stat))
      })
    } else if (group.group === 'mercenary') {
      appendMercenaryStatGroup(group, qAnd, qNot, query.stats)
    }
  }

  for (const stat of realStats) {
    if (stat.not) {
      qNot.filters.push(...everyTradeIdToQuery(stat))
    } else {
      appendAndFilter(stat, qAnd, query.stats)
    }
  }

  if (qNot.filters.length) {
    query.stats.push(qNot)
  }
}

/**
 * Builds the official Path of Exile Trade API search request payload from UI item/stat filters.
 * @param filters - Item-level filter selections.
 * @param stats - Stat filters and logical groups.
 * @param adapter - Optional game adapter override (defaults to active `AppConfig().game`).
 * @returns Serialized `TradeRequest` payload sorted ascending by price.
 */
export function createTradeRequest (
  filters: ItemFilters,
  stats: FilterOrGroup[],
  adapter: IGameAdapter = getGameAdapter(AppConfig().game)
): TradeRequest {
  const body: TradeRequest = {
    query: {
      status: {
        option: filters.trade.offline
          ? 'any'
          : (filters.trade.merchantOnly ? 'securable' : 'available')
      },
      stats: [
        { type: 'and', filters: [] }
      ],
      filters: {}
    },
    sort: {
      price: 'asc'
    }
  }
  const { query } = body

  applyTradeMetaFilters(filters, query, adapter)
  applyIdentityAndTypeFilters(filters, query)
  applyScalarMiscAndMapFilters(filters, query, adapter)
  applyInternalStatFilters(stats, query, adapter)
  applyStatGroups(filters, stats, query)

  return body
}
