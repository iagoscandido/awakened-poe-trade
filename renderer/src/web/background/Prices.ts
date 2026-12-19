import { shallowRef, watch, readonly } from 'vue'
import { createGlobalState } from '@vueuse/core'
import { Host } from '@/web/background/IPC'
import { AppConfig } from '@/web/Config'
import { getGameAdapter, type IPriceDatabaseEntry } from '@/games'
import { useLeagues } from './Leagues'
import {
  autoCurrency as formatAutoCurrency,
  displayRounding,
  type CurrencyValue
} from './prices/currency-format'
import { leagueIdToNinjaSlug } from './prices/league-slug'
import { denseInfoToDetailsId } from './prices/poe1-blob-parser'

export type { CurrencyValue }
export { displayRounding }

interface NinjaDenseInfo {
  chaos: number
  graph: Array<number | null>
  name: string
  variant?: string
  volume?: number
}

const RETRY_INTERVAL_MS = 4 * 60 * 1000
const UPDATE_INTERVAL_MS = 31 * 60 * 1000
const INTEREST_SPAN_MS = 20 * 60 * 1000

interface DbQuery {
  ns: string
  name: string
  variant: string | undefined
}

export const usePoeninja = createGlobalState(() => {
  const leagues = useLeagues()

  const xchgRate = shallowRef<number | undefined>(undefined)

  const isLoading = shallowRef(false)
  let PRICES_DB: IPriceDatabaseEntry[] = []
  let lastUpdateTime = 0
  let downloadController: AbortController | undefined
  let lastInterestTime = 0

  async function load (force: boolean = false) {
    const league = leagues.selected.value
    if (!league || !league.isPopular || league.realm !== 'pc-ggg') return

    if (!force && (
      (Date.now() - lastUpdateTime) < UPDATE_INTERVAL_MS ||
      (Date.now() - lastInterestTime) > INTEREST_SPAN_MS
    )) return
    if (downloadController) downloadController.abort()

    try {
      isLoading.value = true
      downloadController = new AbortController()
      const adapter = getGameAdapter(AppConfig().game)
      PRICES_DB = adapter.loadNinjaPrices
        ? await adapter.loadNinjaPrices(league.id, downloadController.signal, Host.proxy)
        : []
      const divine = findPriceByQuery({ ns: 'ITEM', name: 'Divine Orb', variant: undefined })
      if (divine && divine.chaos >= 10) {
        xchgRate.value = divine.chaos
      }
      lastUpdateTime = Date.now()
    } finally {
      isLoading.value = false
    }
  }

  function queuePricesFetch () {
    lastInterestTime = Date.now()
    load()
  }

  function findPriceByQuery (query: DbQuery) {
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

      const adapter = getGameAdapter(AppConfig().game)
      const leagueSlug = leagueIdToNinjaSlug(leagues.selectedId.value!)
      return {
        ...info,
        url: adapter.getPoeNinjaWebUrl(leagueSlug, url, denseInfoToDetailsId(info))
      }
    }
    return null
  }

  function autoCurrency (value: number | [number, number]): CurrencyValue {
    return formatAutoCurrency(value, xchgRate.value)
  }

  setInterval(() => {
    load()
  }, RETRY_INTERVAL_MS)

  watch(leagues.selectedId, () => {
    xchgRate.value = undefined
    PRICES_DB = []
    load(true)
  })

  return {
    xchgRate: readonly(xchgRate),
    findPriceByQuery,
    autoCurrency,
    queuePricesFetch,
    initialLoading: () => isLoading.value && !PRICES_DB.length
  }
})
