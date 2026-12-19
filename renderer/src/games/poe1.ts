import type { IGameAdapter, IGameLeague } from './types'
import { splitJsonBlob } from '@/web/background/prices/poe1-blob-parser'

interface IPoe1ApiLeague {
  id: string
  event?: boolean
  rules: Array<{ id: string }>
}

const PERMANENT_HC = ['Hardcore', '專家模式']

/**
 * Game adapter implementing Path of Exile 1 endpoints, data paths, and trade rules.
 */
export const poe1Adapter: IGameAdapter = {
  id: 'poe1',
  defaultWindowTitle: 'Path of Exile',
  wikiHost: 'www.poewiki.net',
  poedbHost: 'poedb.tw',
  craftOfExileGame: 'poe1',
  armourFilterGroup: 'armour_filters',
  weaponFilterGroup: 'weapon_filters',
  ilvlAndQualityFilterGroup: 'misc_filters',
  areaLevelFilterGroup: 'map_filters',
  supportsSplitFilter: true,
  supportsPoe1Influences: true,
  defaultTradeCurrency: 'chaos_divine',
  strikeThroughExalted: true,
  primaryCurrencyId: 'chaos',
  primaryCurrencyLabel: 'chaos',
  primaryCurrencyIcon: '/images/chaos.png',
  divineCurrencyIcon: '/images/divine.png',
  getCurrencyIcon (currency: string): string | undefined {
    if (currency === 'chaos') return '/images/chaos.png'
    if (currency === 'divine') return '/images/divine.png'
    if (currency === 'exalted') return '/images/exa.png'
    return undefined
  },
  shouldValidateDelayedStats: true,
  supportsBlightedMaps: true,
  shouldHideFixedStats: true,
  shouldHideUniqueBaseImplicits: true,
  showLowModTiers: false,

  resolveDataPath (lang: string): string {
    return lang === 'pt-BR' ? 'en' : lang
  },

  normalizeClientStrings (loaded) {
    return loaded
  },

  parseSectionProps () {},

  parseElementalDamageLine () {
    return undefined
  },

  resolveModHeaderType () {
    return undefined
  },

  formatModTierLabel () {
    return undefined
  },

  getLeaguesUrl (apiHost: string): string {
    return `${apiHost}/api/leagues?type=main&realm=pc`
  },

  parseLeaguesResponse (data: unknown): IGameLeague[] {
    const leagues = data as IPoe1ApiLeague[]
    return leagues
      .filter(league =>
        !PERMANENT_HC.includes(league.id) &&
        !league.rules.some(rule => rule.id === 'NoParties' ||
          (rule.id === 'HardMode' && !league.event)))
      .map(league => ({ id: league.id, isPopular: true }))
  },

  getTradeSearchApiUrl (endpoint: string, leagueId: string): string {
    return `${endpoint}/api/trade/search/${leagueId}`
  },

  getTradeFetchApiUrl (endpoint: string, ids: string[], queryId: string): string {
    return `${endpoint}/api/trade/fetch/${ids.join(',')}?query=${queryId}`
  },

  getTradeSearchWebUrl (endpoint: string, leagueId: string, queryId?: string, queryJson?: string): string {
    return queryId
      ? `https://${endpoint}/trade/search/${leagueId}/${queryId}`
      : `https://${endpoint}/trade/search/${leagueId}?q=${queryJson ?? ''}`
  },

  getTradeExchangeApiUrl (endpoint: string, leagueId: string): string {
    return `${endpoint}/api/trade/exchange/${leagueId}`
  },

  getTradeExchangeWebUrl (endpoint: string, leagueId: string, queryJson: string): string {
    return `https://${endpoint}/trade/exchange/${leagueId}?q=${queryJson}`
  },

  shouldSendCurrencyOption (): boolean {
    return true
  },

  getPoeNinjaOverviewUrl (leagueId: string): string {
    return `poe.ninja/poe1/api/economy/current/dense/overviews?league=${leagueId}&language=en`
  },

  getPoeNinjaExchangeOverviewUrl (leagueId: string, type: string): string {
    return `poe.ninja/poe1/api/economy/exchange/current/overview?league=${leagueId}&type=${type}`
  },

  getPoeNinjaStashOverviewUrl (leagueId: string, type: string): string {
    return `poe.ninja/poe1/api/economy/stash/current/item/overview?league=${leagueId}&type=${type}`
  },

  getPoeNinjaWebUrl (leagueSlug: string, categoryUrl: string, detailsId: string): string {
    return `https://poe.ninja/poe1/economy/${leagueSlug}/${categoryUrl}/${detailsId}`
  },

  formatTradeVolume () {
    return undefined
  },

  async loadNinjaPrices (leagueId, signal, proxyFetch) {
    if (!proxyFetch) {
      throw new Error('proxyFetch is required to load PoE 1 poe.ninja prices')
    }
    const response = await proxyFetch(poe1Adapter.getPoeNinjaOverviewUrl(leagueId), { signal })
    const jsonBlob = await response.text()
    return splitJsonBlob(jsonBlob)
  }
}
