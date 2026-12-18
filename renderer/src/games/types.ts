import type { GameVersion } from '@ipc/types'
import type { TranslationDict } from '@/assets/data/interfaces'

/**
 * Normalized league entry returned by game-specific league parsers.
 */
export interface IGameLeague {
  id: string
  isPopular: boolean
}

/**
 * Strategy contract isolating Path of Exile 1 and Path of Exile 2 rules
 * for game data, leagues, official Trade API, and poe.ninja endpoints.
 */
export interface IGameAdapter {
  readonly id: GameVersion
  readonly defaultWindowTitle: string
  readonly wikiHost: string
  readonly poedbHost: string
  readonly craftOfExileGame: GameVersion
  readonly armourFilterGroup: string
  readonly weaponFilterGroup: string
  readonly ilvlAndQualityFilterGroup: string
  readonly areaLevelFilterGroup: string
  readonly supportsSplitFilter: boolean
  readonly supportsPoe1Influences: boolean
  readonly defaultTradeCurrency: string
  readonly strikeThroughExalted: boolean
  readonly primaryCurrencyId: 'chaos' | 'exalted'
  readonly primaryCurrencyLabel: string
  readonly primaryCurrencyIcon: string
  readonly divineCurrencyIcon: string
  getCurrencyIcon: (currency: string) => string | undefined
  readonly shouldValidateDelayedStats: boolean
  readonly supportsBlightedMaps: boolean
  resolveDataPath: (lang: string) => string
  normalizeClientStrings: (loaded: TranslationDict, fallback: TranslationDict) => TranslationDict
  getLeaguesUrl: (apiHost: string) => string
  parseLeaguesResponse: (data: unknown) => IGameLeague[]
  getTradeSearchApiUrl: (endpoint: string, leagueId: string) => string
  getTradeFetchApiUrl: (endpoint: string, ids: string[], queryId: string) => string
  getTradeSearchWebUrl: (endpoint: string, leagueId: string, queryId?: string, queryJson?: string) => string
  getTradeExchangeApiUrl: (endpoint: string, leagueId: string) => string
  getTradeExchangeWebUrl: (endpoint: string, leagueId: string, queryJson: string) => string
  shouldSendCurrencyOption: (currency: string) => boolean
  getPoeNinjaOverviewUrl: (leagueId: string) => string
  getPoeNinjaExchangeOverviewUrl: (leagueId: string, type: string) => string
  getPoeNinjaStashOverviewUrl: (leagueId: string, type: string) => string
  getPoeNinjaWebUrl: (leagueSlug: string, categoryUrl: string, detailsId: string) => string
}
