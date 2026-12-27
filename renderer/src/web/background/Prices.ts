import { shallowRef, watch, readonly } from 'vue'
import { createGlobalState } from '@vueuse/core'
import { Host } from '@/web/background/IPC'
import { AppConfig } from '@/web/Config'
import { useLeagues } from './Leagues'
import { stableCurrencyForGame } from '@/web/currency-assets'
import type { CurrencyCode } from '@/web/currency-assets'
import type { ParsedItem } from '@/parser'
import {
  createPoeNinjaMarketSummary,
  getPoeNinjaExchangeType
} from './poe-ninja-exchange'
import type { PoeNinjaExchangeOverview, PoeNinjaExchangeType } from './poe-ninja-exchange'

interface NinjaDenseInfo {
  chaos: number
  graph: Array<number | null>
  name: string
  variant?: string
}

type PriceDatabase = Array<{ ns: string, url: string, lines: string }>
const RETRY_INTERVAL_MS = 4 * 60 * 1000
const UPDATE_INTERVAL_MS = 31 * 60 * 1000
const INTEREST_SPAN_MS = 20 * 60 * 1000

interface DbQuery {
  ns: string
  name: string
  variant: string | undefined
}

export interface CurrencyValue {
  min: number
  max: number
  currency: CurrencyCode
}

export const usePoeninja = createGlobalState(() => {
  const leagues = useLeagues()

  const xchgRate = shallowRef<number | undefined>(undefined)

  const isLoading = shallowRef(false)
  const exchangeOverviewCache = new Map<string, {
    overview: PoeNinjaExchangeOverview
    fetchedAt: number
  }>()
  const exchangeOverviewRequests = new Map<string, Promise<PoeNinjaExchangeOverview>>()
  let PRICES_DB: PriceDatabase = []
  let lastUpdateTime = 0
  let downloadController: AbortController | undefined
  let lastInterestTime = 0
  let stopWatchingGame: (() => void) | undefined

  function exchangeOverviewKey (game: 'poe1' | 'poe2', leagueId: string, type: PoeNinjaExchangeType): string {
    return `${game}:${leagueId}:${type}`
  }

  async function loadExchangeOverview (
    game: 'poe1' | 'poe2',
    leagueId: string,
    type: PoeNinjaExchangeType
  ): Promise<PoeNinjaExchangeOverview> {
    const key = exchangeOverviewKey(game, leagueId, type)
    const cached = exchangeOverviewCache.get(key)
    if (cached && Date.now() - cached.fetchedAt < UPDATE_INTERVAL_MS) {
      return cached.overview
    }

    const inFlight = exchangeOverviewRequests.get(key)
    if (inFlight) return await inFlight

    const request = (async () => {
      const path = `${game}/api/economy/exchange/current/overview?league=${encodeURIComponent(leagueId)}&type=${encodeURIComponent(type)}`
      const response = await Host.proxy(`poe.ninja/${path}`)
      if (!response.ok) {
        throw new Error(`poe.ninja exchange overview returned HTTP ${response.status}`)
      }

      const data: unknown = await response.json()
      if (!isPoeNinjaExchangeOverview(data)) {
        throw new Error('Unexpected poe.ninja exchange overview format')
      }

      exchangeOverviewCache.set(key, { overview: data, fetchedAt: Date.now() })
      return data
    })()
    exchangeOverviewRequests.set(key, request)

    try {
      return await request
    } finally {
      if (exchangeOverviewRequests.get(key) === request) {
        exchangeOverviewRequests.delete(key)
      }
    }
  }

  async function loadMarketSummary (item: ParsedItem, leagueId: string) {
    ensureGameWatcher()

    const game = AppConfig().game
    const league = leagues.selected.value
    if (
      !league ||
      league.id !== leagueId ||
      !league.isPopular ||
      (game === 'poe1' && league.realm !== 'pc-ggg')
    ) return undefined

    const type = getPoeNinjaExchangeType(game, item.info, item.category)
    if (!type) return undefined

    const overview = await loadExchangeOverview(game, leagueId, type)
    if (AppConfig().game !== game || leagues.selected.value?.id !== leagueId) return undefined

    return createPoeNinjaMarketSummary(
      overview,
      game,
      item.info,
      item.category,
      item.stackSize?.value
    )
  }

  function ensureGameWatcher () {
    if (stopWatchingGame) return

    stopWatchingGame = watch(() => AppConfig().game, () => {
      downloadController?.abort()
      lastUpdateTime = 0
      xchgRate.value = undefined
      PRICES_DB = []
      exchangeOverviewCache.clear()
      exchangeOverviewRequests.clear()
    })
  }

  async function load (force: boolean = false) {
    ensureGameWatcher()

    const game = AppConfig().game
    const league = leagues.selected.value
    if (
      !league ||
      !league.isPopular ||
      (game === 'poe1' && league.realm !== 'pc-ggg')
    ) return

    if (!force && (
      (Date.now() - lastUpdateTime) < UPDATE_INTERVAL_MS ||
      (Date.now() - lastInterestTime) > INTEREST_SPAN_MS
    )) return
    if (downloadController) {
      downloadController.abort()
    }

    const controller = new AbortController()
    downloadController = controller
    try {
      isLoading.value = true
      if (
        controller.signal.aborted ||
        downloadController !== controller ||
        AppConfig().game !== game ||
        leagues.selected.value?.id !== league.id
      ) return

      if (game === 'poe2') {
        const overview = await loadExchangeOverview(game, league.id, 'Currency')
        if (
          controller.signal.aborted ||
          downloadController !== controller ||
          AppConfig().game !== game ||
          leagues.selected.value?.id !== league.id ||
          !overview?.core?.rates ||
          !Array.isArray(overview.lines) ||
          !Array.isArray(overview.items) ||
          overview.core.primary !== 'divine' ||
          overview.core.secondary !== 'chaos' ||
          !Number.isFinite(overview.core.rates.chaos) ||
          overview.core.rates.chaos <= 0
        ) {
          throw new Error('Unexpected poe.ninja PoE 2 currency rate format')
        }

        const exaltedOrbId = overview.items.find(item => item.name === 'Exalted Orb')?.id
        const exaltedOrbValue = overview.lines.find(line => line.id === exaltedOrbId)?.primaryValue
        if (!exaltedOrbId || typeof exaltedOrbValue !== 'number' ||
          !Number.isFinite(exaltedOrbValue) || exaltedOrbValue <= 0) {
          throw new Error('PoE 2 Exalted Orb rate is missing from poe.ninja')
        }

        xchgRate.value = exaltedOrbValue * overview.core.rates.chaos
      } else {
        const response = await Host.proxy(`poe.ninja/poe1/api/economy/current/dense/overviews?league=${encodeURIComponent(league.id)}&language=en`, {
          signal: controller.signal
        })
        const jsonBlob = await response.text()
        if (
          controller.signal.aborted ||
          downloadController !== controller ||
          AppConfig().game !== game ||
          leagues.selected.value?.id !== league.id
        ) return

        PRICES_DB = splitJsonBlob(jsonBlob)
        const divine = findPriceByQuery({ ns: 'ITEM', name: 'Divine Orb', variant: undefined })
        if (divine && divine.chaos >= 30) {
          xchgRate.value = divine.chaos
        }
      }
      lastUpdateTime = Date.now()
    } catch (e) {
      if (
        controller.signal.aborted ||
        downloadController !== controller ||
        AppConfig().game !== game ||
        leagues.selected.value?.id !== league.id
      ) return
      if (game === 'poe2') {
        console.error('Failed to load PoE 2 currency exchange rate', e)
      } else {
        throw e
      }
    } finally {
      if (downloadController === controller) {
        downloadController = undefined
        isLoading.value = false
      }
    }
  }

  function queuePricesFetch () {
    lastInterestTime = Date.now()
    load()
  }

  function selectedLeagueToUrl (): string {
    const league = leagues.selectedId.value!
    switch (league) {
      case 'Standard': return 'standard'
      case 'Hardcore': return 'hardcore'
      default: {
        let ninjaId = league.replace('Hardcore ', '').toLowerCase()
        if (league.startsWith('Hardcore ')) {
          ninjaId += 'hc'
        }
        return ninjaId
      }
    }
  }

  function findPriceByQuery (query: DbQuery) {
    if (AppConfig().game !== 'poe1') return null

    // NOTE: order of keys is important
    const searchString = JSON.stringify({
      name: query.name,
      variant: query.variant,
      chaos: 0
    }).replace(':0}', ':')

    for (const { ns, url, lines } of PRICES_DB) {
      if (ns !== query.ns) continue

      const startPos = lines.indexOf(searchString)
      if (startPos === -1) continue
      const endPos = lines.indexOf('}', startPos)

      const info: NinjaDenseInfo = JSON.parse(lines.slice(startPos, endPos + 1))

      return {
        ...info,
        url: `https://poe.ninja/poe1/economy/${selectedLeagueToUrl()}/${url}/${denseInfoToDetailsId(info)}`
      }
    }
    return null
  }

  function autoCurrency (value: number | [number, number]): CurrencyValue {
    const stableCurrency = stableCurrencyForGame(AppConfig().game)
    if (Array.isArray(value)) {
      if (value[1] > (xchgRate.value || 9999)) {
        return { min: chaosToStable(value[0]), max: chaosToStable(value[1]), currency: stableCurrency }
      }
      return { min: value[0], max: value[1], currency: 'chaos' }
    }
    if (value > ((xchgRate.value || 9999) * 0.94)) {
      if (value < ((xchgRate.value || 9999) * 1.06)) {
        return { min: 1, max: 1, currency: stableCurrency }
      } else {
        return { min: chaosToStable(value), max: chaosToStable(value), currency: stableCurrency }
      }
    }
    return { min: value, max: value, currency: 'chaos' }
  }

  function chaosToStable (count: number) {
    return count / (xchgRate.value || 9999)
  }

  setInterval(() => {
    load()
  }, RETRY_INTERVAL_MS)

  watch(leagues.selectedId, () => {
    lastUpdateTime = 0
    xchgRate.value = undefined
    PRICES_DB = []
    exchangeOverviewCache.clear()
    exchangeOverviewRequests.clear()
    load(true)
  })

  return {
    xchgRate: readonly(xchgRate),
    findPriceByQuery,
    loadMarketSummary,
    autoCurrency,
    queuePricesFetch,
    initialLoading: () => isLoading.value && !PRICES_DB.length && !xchgRate.value
  }
})

function isPoeNinjaExchangeOverview (value: unknown): value is PoeNinjaExchangeOverview {
  if (typeof value !== 'object' || value === null) return false

  const overview = value as {
    core?: { primary?: unknown, rates?: unknown }
    items?: unknown
    lines?: unknown
  }
  return (
    typeof overview.core?.primary === 'string' &&
    typeof overview.core.rates === 'object' &&
    overview.core.rates !== null &&
    Array.isArray(overview.items) &&
    Array.isArray(overview.lines)
  )
}

function denseInfoToDetailsId (info: NinjaDenseInfo): string {
  return ((info.variant) ? `${info.name}, ${info.variant}` : info.name)
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9:\- ]/g, '')
    .toLowerCase()
    .replace(/ /g, '-')
}

function splitJsonBlob (jsonBlob: string): PriceDatabase {
  const NINJA_OVERVIEW = '{"type":"'
  const NAMESPACE_MAP: Array<{ ns: string, url: string, type: string }> = [
    { ns: 'ITEM', url: 'currency', type: 'Currency' },
    { ns: 'ITEM', url: 'fragments', type: 'Fragment' },
    { ns: 'ITEM', url: 'delirium-orbs', type: 'DeliriumOrb' },
    { ns: 'ITEM', url: 'artifacts', type: 'Artifact' },
    { ns: 'ITEM', url: 'base-types', type: 'BaseType' },
    { ns: 'ITEM', url: 'fossils', type: 'Fossil' },
    { ns: 'ITEM', url: 'resonators', type: 'Resonator' },
    { ns: 'ITEM', url: 'incubators', type: 'Incubator' },
    { ns: 'ITEM', url: 'oils', type: 'Oil' },
    { ns: 'ITEM', url: 'vials', type: 'Vial' },
    { ns: 'ITEM', url: 'invitations', type: 'Invitation' },
    { ns: 'ITEM', url: 'blighted-maps', type: 'BlightedMap' },
    { ns: 'ITEM', url: 'blight-ravaged-maps', type: 'BlightRavagedMap' },
    { ns: 'ITEM', url: 'essences', type: 'Essence' },
    { ns: 'ITEM', url: 'maps', type: 'Map' },
    { ns: 'ITEM', url: 'tattoos', type: 'Tattoo' },
    { ns: 'ITEM', url: 'omens', type: 'Omen' },
    { ns: 'ITEM', url: 'coffins', type: 'Coffin' },
    { ns: 'ITEM', url: 'allflame-embers', type: 'AllflameEmber' },
    { ns: 'ITEM', url: 'djinn-coins', type: 'DjinnCoin' },
    { ns: 'ITEM', url: 'astrolabes', type: 'Astrolabe' },
    { ns: 'ITEM', url: 'runegrafts', type: 'Runegraft' },
    { ns: 'ITEM', url: 'ducats', type: 'Ducat' },
    { ns: 'ITEM', url: 'enshrouding-crystals', type: 'EnshroudingCrystal' },
    { ns: 'ITEM', url: 'corpses', type: 'Corpse' },
    { ns: 'ITEM', url: 'threads', type: 'Thread' },
    { ns: 'DIVINATION_CARD', url: 'divination-cards', type: 'DivinationCard' },
    { ns: 'CAPTURED_BEAST', url: 'beasts', type: 'Beast' },
    { ns: 'UNIQUE', url: 'unique-jewels', type: 'UniqueJewel' },
    { ns: 'UNIQUE', url: 'unique-flasks', type: 'UniqueFlask' },
    { ns: 'UNIQUE', url: 'unique-weapons', type: 'UniqueWeapon' },
    { ns: 'UNIQUE', url: 'unique-armours', type: 'UniqueArmour' },
    { ns: 'UNIQUE', url: 'unique-accessories', type: 'UniqueAccessory' },
    { ns: 'UNIQUE', url: 'unique-maps', type: 'UniqueMap' },
    { ns: 'UNIQUE', url: 'unique-relics', type: 'UniqueRelic' },
    { ns: 'UNIQUE', url: 'unique-tinctures', type: 'UniqueTincture' },
    { ns: 'GEM', url: 'skill-gems', type: 'SkillGem' }
  ]

  const database: PriceDatabase = []
  let startPos = jsonBlob.indexOf(NINJA_OVERVIEW)
  if (startPos === -1) return []

  while (true) {
    const endPos = jsonBlob.indexOf(NINJA_OVERVIEW, startPos + 1)

    const type = jsonBlob.slice(
      startPos + NINJA_OVERVIEW.length,
      jsonBlob.indexOf('"', startPos + NINJA_OVERVIEW.length)
    )
    const lines = jsonBlob.slice(startPos, (endPos === -1) ? jsonBlob.length : endPos)

    const isSupported = NAMESPACE_MAP.find(entry => entry.type === type)
    if (isSupported) {
      database.push({ ns: isSupported.ns, url: isSupported.url, lines })
    }

    if (endPos === -1) break
    startPos = endPos
  }
  return database
}

export function displayRounding (value: number, fraction: boolean = false): string {
  if (fraction && Math.abs(value) < 1) {
    if (value === 0) return '0'
    const r = `1\u200A/\u200A${displayRounding(1 / value)}`
    return r === '1\u200A/\u200A1' ? '1' : r
  }
  if (Math.abs(value) < 10) {
    return Number(value.toFixed(1)).toString().replace('.', '\u200A.\u200A')
  }
  return Math.round(value).toString()
}
