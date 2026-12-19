import type { IGameAdapter, IGameLeague } from './types'
import {
  parsePoe2ElementalDamageLine,
  parsePoe2SectionProps,
  resolvePoe2ModHeaderType
} from './poe2/parser'
import {
  formatHourlyVolume,
  getPoe2ExchangeOverviewUrl,
  getPoe2StashOverviewUrl,
  loadPoe2NinjaPrices
} from './poe2/prices'

interface IPoe2LeaguesResponse {
  result: Array<{
    id: string
    realm: string
    text: string
  }>
}

const PERMANENT_HC = ['Hardcore', '專家模式']

/**
 * Game adapter implementing Path of Exile 2 endpoints, data paths, and trade rules.
 */
export const poe2Adapter: IGameAdapter = {
  id: 'poe2',
  defaultWindowTitle: 'Path of Exile 2',
  wikiHost: 'www.poe2wiki.net',
  poedbHost: 'poe2db.tw',
  craftOfExileGame: 'poe2',
  armourFilterGroup: 'equipment_filters',
  weaponFilterGroup: 'equipment_filters',
  ilvlAndQualityFilterGroup: 'type_filters',
  areaLevelFilterGroup: 'misc_filters',
  supportsSplitFilter: false,
  supportsPoe1Influences: false,
  defaultTradeCurrency: 'exalted_divine',
  strikeThroughExalted: false,
  primaryCurrencyId: 'exalted',
  primaryCurrencyLabel: 'exalted',
  primaryCurrencyIcon: '/images/poe2/exa.png',
  divineCurrencyIcon: '/images/poe2/divine.png',
  getCurrencyIcon (currency: string): string | undefined {
    if (currency === 'exalted') return '/images/poe2/exa.png'
    if (currency === 'divine') return '/images/poe2/divine.png'
    if (currency === 'chaos') return '/images/poe2/chaos.png'
    return undefined
  },
  shouldValidateDelayedStats: false,
  supportsBlightedMaps: false,
  shouldHideFixedStats: false,
  shouldHideUniqueBaseImplicits: false,
  showLowModTiers: true,

  resolveDataPath (): string {
    return 'poe2/en'
  },

  normalizeClientStrings (loaded, fallback) {
    return {
      ...fallback,
      ...loaded,
      MAP_TIER: fallback.MAP_TIER,
      UNIDENTIFIED: fallback.UNIDENTIFIED
    }
  },

  parseSectionProps: parsePoe2SectionProps,

  parseElementalDamageLine: parsePoe2ElementalDamageLine,

  resolveModHeaderType: resolvePoe2ModHeaderType,

  formatModTierLabel (tier, generation) {
    const prefix = generation === 'prefix' ? 'P' : generation === 'suffix' ? 'S' : 'T'
    return `${prefix}${tier}`
  },

  getLeaguesUrl (apiHost: string): string {
    return `${apiHost}/api/trade2/data/leagues`
  },

  parseLeaguesResponse (data: unknown): IGameLeague[] {
    const res = data as IPoe2LeaguesResponse
    return res.result
      .filter(league => league.realm === 'poe2' && !PERMANENT_HC.includes(league.id))
      .map(league => ({ id: league.id, isPopular: true }))
  },

  getTradeSearchApiUrl (endpoint: string, leagueId: string): string {
    return `${endpoint}/api/trade2/search/poe2/${leagueId}`
  },

  getTradeFetchApiUrl (endpoint: string, ids: string[], queryId: string): string {
    return `${endpoint}/api/trade2/fetch/${ids.join(',')}?query=${queryId}&realm=poe2`
  },

  getTradeSearchWebUrl (endpoint: string, leagueId: string, queryId?: string, queryJson?: string): string {
    return queryId
      ? `https://${endpoint}/trade2/search/poe2/${leagueId}/${queryId}`
      : `https://${endpoint}/trade2/search/poe2/${leagueId}?q=${queryJson ?? ''}`
  },

  getTradeExchangeApiUrl (endpoint: string, leagueId: string): string {
    return `${endpoint}/api/trade2/exchange/poe2/${leagueId}`
  },

  getTradeExchangeWebUrl (endpoint: string, leagueId: string, queryJson: string): string {
    return `https://${endpoint}/trade2/exchange/poe2/${leagueId}?q=${queryJson}`
  },

  shouldSendCurrencyOption (currency: string): boolean {
    return currency !== 'chaos_divine'
  },

  getPoeNinjaOverviewUrl (leagueId: string): string {
    return `poe.ninja/poe2/api/economy/exchange/current/overview?league=${leagueId}&type=Currency`
  },

  getPoeNinjaExchangeOverviewUrl (leagueId: string, type: string): string {
    return getPoe2ExchangeOverviewUrl(leagueId, type)
  },

  getPoeNinjaStashOverviewUrl (leagueId: string, type: string): string {
    return getPoe2StashOverviewUrl(leagueId, type)
  },

  getPoeNinjaWebUrl (leagueSlug: string, categoryUrl: string, detailsId: string): string {
    return `https://poe.ninja/poe2/economy/${leagueSlug}/${categoryUrl}/${detailsId}`
  },

  formatTradeVolume: formatHourlyVolume,

  loadNinjaPrices: loadPoe2NinjaPrices
}
