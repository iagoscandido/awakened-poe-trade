import { computed, readonly, shallowReactive, shallowRef, type ComputedRef, type Ref } from 'vue'
import type { ParsedItem } from '@/parser'
import { getGameAdapter } from '@/games'
import { useLeagues } from '@/web/background/Leagues'
import { usePoeninja } from '@/web/background/Prices'
import { AppConfig } from '@/web/Config'
import type { ItemFilters } from '../filters/interfaces'
import { getDetailsId } from '../trends/getDetailsId'
import { computeMarketRatios, type IMarketRatio } from './market-ratio'
import { execBulkSearch, type BulkSearch, type PricingResult } from './pathofexile-bulk'

/**
 * Manages Trade API bulk exchange searches, optimistic loading of secondary currency tabs,
 * and cancellation via sequence ID for `TradeBulk.vue`.
 * @returns Reactive bulk search state (`error`, `result`) and `search` action.
 */
export function useTradeBulkSearch () {
  type BulkSearchExtended = Record<'xchgChaos' | 'xchgStable', {
    listed: Ref<BulkSearch | null>
    listedLazy: ComputedRef<readonly PricingResult[]>
  }>

  let searchId = 0
  const error = shallowRef<string | null>(null)
  const result = shallowRef<BulkSearchExtended | null>(null)

  function getResultsByHave (
    item: ParsedItem,
    filters: ItemFilters,
    preloaded: Array<BulkSearch | null>,
    have: 'divine' | 'chaos' | 'exalted'
  ) {
    const _result = shallowRef(
      preloaded.some(res => res?.haveTag === have)
        ? shallowReactive(preloaded.find(res => res?.haveTag === have)!)
        : null)
    const items = shallowRef<PricingResult[]>(_result.value?.listed ?? [])
    let requested: boolean = (_result.value != null)

    const listedLazy = computed(() => {
      if (!requested) {
        ;(async function () {
          try {
            requested = true
            _result.value = shallowReactive((await execBulkSearch(
              item, filters, [have], { accountName: AppConfig().accountName }))[0]!
            )
            items.value = _result.value.listed
            const otherHave = (have === 'divine')
              ? result.value!.xchgChaos.listed.value!
              : result.value!.xchgStable.listed.value!
            // fix best guess we did while making optimistic search
            otherHave.total -= _result.value.total
          } catch (err) {
            error.value = (err as Error).message
          }
        })()
      }

      return items.value
    })

    return { listed: _result, listedLazy }
  }

  async function search (item: ParsedItem, filters: ItemFilters): Promise<void> {
    try {
      searchId += 1
      error.value = null
      result.value = null

      const _searchId = searchId

      // override, because at league start many players set wrong price, and this breaks optimistic search
      const primaryCurr = getGameAdapter(AppConfig().game).primaryCurrencyId
      const primaryRefName = (primaryCurr === 'exalted') ? 'Exalted Orb' : 'Chaos Orb'
      const have = (item.info.refName === primaryRefName)
        ? ['divine']
        : (item.info.refName === 'Divine Orb')
            ? [primaryCurr]
            : ['divine', primaryCurr]

      const optimisticSearch = await execBulkSearch(
        item, filters, have, { accountName: AppConfig().accountName })
      if (_searchId === searchId) {
        result.value = {
          xchgStable: getResultsByHave(item, filters, optimisticSearch, 'divine'),
          xchgChaos: getResultsByHave(item, filters, optimisticSearch, primaryCurr)
        }
      }
    } catch (err) {
      error.value = (err as Error).message
    }
  }

  return { error, result, search }
}

/**
 * Looks up `poe.ninja` prices for the active bulk item and computes synthetic market ratios.
 * @returns Reactive `marketRatio` map and `find` updater.
 */
export function useMarketRatioFinder () {
  type MarketRatioMap = Record<'xchgChaos' | 'xchgStable', IMarketRatio | undefined>

  const { selected: defaultLeague } = useLeagues()
  const { findPriceByQuery, xchgRate } = usePoeninja()
  const marketRatio = shallowRef<MarketRatioMap>({ xchgChaos: undefined, xchgStable: undefined })

  function find (item: ParsedItem, filters: ItemFilters): void {
    marketRatio.value = { xchgChaos: undefined, xchgStable: undefined }

    if (filters.trade.league !== defaultLeague.value?.id) return

    const detailsId = getDetailsId(item)
    const priceEntry = detailsId && findPriceByQuery(detailsId)
    if (!priceEntry) return

    marketRatio.value = computeMarketRatios(priceEntry.chaos, xchgRate.value)
  }

  return { marketRatio: readonly(marketRatio), find }
}
