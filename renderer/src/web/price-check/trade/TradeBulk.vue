<template>
  <div v-if="!error" class="layout-column min-h-0" style="height: auto;">
    <div v-if="!isPoe2" :class="$style.legacyMessage">
      {{ t(':legacy_bulk_xchg_msg') }}
    </div>
    <div v-if="marketSummary" :class="$style.marketSummary">
      <div class="min-w-0">
        <div class="text-xs text-gray-400">{{ t(':market_price') }} · {{ t(':unit_price') }}</div>
        <div class="flex items-center font-semibold">
          <span>≈ {{ formatMarketValue(marketSummary.mainValue) }}</span>
          <img :src="marketCurrencyIcon(marketSummary.mainCurrency)" alt="" :class="$style.marketCurrencyIcon">
          <span class="text-sm">{{ marketCurrencyLabel(marketSummary.mainCurrency) }}</span>
        </div>
        <div v-if="mainStackValue != null && item.stackSize" class="text-xs text-gray-400">
          {{ t(':stack_value') }} ×{{ item.stackSize.value }}:
          ≈ {{ formatMarketValue(mainStackValue) }}
          {{ marketCurrencyLabel(marketSummary.mainCurrency) }}
        </div>
      </div>
      <div class="flex flex-col items-end">
        <svg v-if="marketSparkline" viewBox="0 0 64 16" aria-hidden="true" :class="$style.marketSparkline">
          <polyline :points="marketSparkline" />
        </svg>
        <div v-if="highestVolumeCurrency" class="flex items-center text-xs text-gray-400">
          {{ t(':highest_volume_pair') }}
          <img :src="marketCurrencyIcon(highestVolumeCurrency)" alt="" :class="$style.marketCurrencyIcon">
          {{ marketCurrencyLabel(highestVolumeCurrency) }}
        </div>
      </div>
      <div :class="$style.marketConversions">
        <span class="text-xs text-gray-400">{{ t(':approximate_conversions') }}</span>
        <span v-for="value in marketSummary.values" v-show="value.currency !== marketSummary.mainCurrency" :key="value.currency" class="flex items-center text-xs">
          ≈ {{ formatMarketValue(value.value) }}
          <img :src="marketCurrencyIcon(value.currency)" alt="" :class="$style.marketCurrencyIcon">
          {{ marketCurrencyLabel(value.currency) }}
        </span>
      </div>
    </div>
    <div v-else-if="marketSummaryLoading" :class="$style.marketStatus">
      {{ t(':market_data_loading') }}
    </div>
    <div v-else-if="marketSummaryError" :class="$style.marketStatus">
      <span>{{ t(':market_data_unavailable') }}</span>
      <button class="btn ml-2" @click="reloadMarketSummary">{{ t('Retry') }}</button>
    </div>
    <!-- @TODO: fix "Matched" text jumping (min-height: 22px) -->
    <div class="mb-2 flex pl-2 justify-between items-baseline" style="min-height: 1.375rem;">
      <div class="flex items-center text-gray-500">
        <span class="mr-1">{{ t(':matched') }}</span>
        <span v-if="!result" class="text-gray-600">...</span>
        <div v-else class="flex items-center">
          <button v-if="isPoe2" class="btn flex items-center mr-1" :style="{ background: selectedCurr !== 'xchgStable' ? 'transparent' : undefined }"
            @click="selectedCurr = 'xchgStable'">
            <img :src="stableCurrencyIcon" :class="$style.currencyIcon">
            <span>{{ result.xchgStable.listed.value?.total ?? '?' }}</span>
          </button>
          <button class="btn flex items-center mr-1" :style="{ background: selectedCurr !== 'xchgChaos' ? 'transparent' : undefined }"
            @click="selectedCurr = 'xchgChaos'">
            <img src="/images/chaos.png" :class="$style.currencyIcon">
            <span>{{ result.xchgChaos.listed.value?.total ?? '?' }}</span>
          </button>
          <button v-if="!isPoe2" class="btn flex items-center mr-1" :style="{ background: selectedCurr !== 'xchgStable' ? 'transparent' : undefined }"
            @click="selectedCurr = 'xchgStable'">
            <img :src="stableCurrencyIcon" :class="$style.currencyIcon">
            <span>{{ result.xchgStable.listed.value?.total ?? '?' }}</span>
          </button>
          <button v-if="isPoe2" class="btn flex items-center mr-1" :style="{ background: selectedCurr !== 'xchgDivine' ? 'transparent' : undefined }"
            @click="selectedCurr = 'xchgDivine'">
            <img src="/images/poe2-divine.png" :class="$style.currencyIcon">
            <span>{{ result.xchgDivine.listed.value?.total ?? '?' }}</span>
          </button>
          <span class="ml-1"><online-filter :filters="filters" api="bulk" /></span>
        </div>
      </div>
      <trade-links v-if="result"
        :get-link="makeTradeLink" />
    </div>
    <div class="layout-column overflow-y-auto overflow-x-hidden" style="height: auto; max-height: 45vh;">
      <table class="table-stripped w-full">
        <thead>
          <tr class="text-left">
            <th :class="$style.tableHeading">
              <div class="px-2">{{ t(':price') }}</div>
            </th>
            <th :class="$style.tableHeading">
              <div class="pl-1 pr-2 flex text-xs" style="line-height: 1.3125rem;"><span class="w-8 inline-block text-right -ml-px mr-px">{{ selectedCurr === 'xchgChaos' ? 'chaos' : (selectedCurr === 'xchgDivine' ? 'div' : (isPoe2 ? 'exalt' : 'div')) }}</span><span>{{ '\u2009' }}/{{ '\u2009' }}</span><span class="w-8 inline-block">{{ t(':bulk') }}</span></div>
            </th>
            <th :class="$style.tableHeading">
              <div class="px-1">{{ t(':stock') }}</div>
            </th>
            <th :class="$style.tableHeading">
              <div class="px-1">{{ t(':fulfill') }}</div>
            </th>
            <th :class="[$style.tableHeading, { 'w-full': !showSeller }]">
              <div class="pr-2 pl-4">
                <span class="ml-1" style="padding-left: 0.375rem;">{{ t(':listed') }}</span>
              </div>
            </th>
            <th v-if="showSeller" class="w-full" :class="$style.tableHeading">
              <div class="px-2">{{ t(':seller') }}</div>
            </th>
          </tr>
        </thead>
        <tbody style="overflow: scroll;">
          <template v-for="(result, idx) in visibleResults">
            <tr v-if="!result" :key="idx">
              <td colspan="100" class="text-transparent">***</td>
            </tr>
            <tr v-else :key="result.id"
              :class="{ [$style.marketRatioRow]: ('marketRatio' in result) }">
              <td class="px-2">{{ Number((result.exchangeAmount / result.itemAmount).toFixed(4)) }}</td>
              <td class="pl-1 whitespace-nowrap"><span class="w-8 inline-block text-right">{{ Number(result.exchangeAmount.toFixed(1)) }}</span><span>{{ '\u2009' }}/{{ '\u2009' }}</span><span class="w-8 inline-block">{{ Number(result.itemAmount.toFixed(1)) }}</span></td>
              <template v-if="'marketRatio' in result">
                <td class="pl-1 pr-2 whitespace-nowrap text-center" :colspan="showSeller ? 4 : 3">{{ t(':market_ratio') }}</td>
              </template>
              <template v-else>
                <td class="px-1 text-right">{{ result.stock }}</td>
                <td class="px-1 text-right"><i v-if="result.stock < result.itemAmount" class="fas fa-exclamation-triangle mr-1 text-gray-500"></i>{{ Math.floor(result.stock / result.itemAmount) }}</td>
                <td class="pr-2 pl-4 whitespace-nowrap">
                  <div class="inline-flex items-center">
                    <div :class="[$style.accountStatus, $style[result.accountStatus]]"></div>
                    <div class="ml-1 font-sans text-xs">{{ result.relativeDate }}</div>
                  </div>
                  <span v-if="!showSeller && result.isMine" class="rounded px-1 text-gray-800 bg-gray-400 ml-1">{{ t('You') }}</span>
                </td>
                <td v-if="showSeller" class="px-2 whitespace-nowrap">
                  <span v-if="result.isMine" class="rounded px-1 text-gray-800 bg-gray-400">{{ t('You') }}</span>
                  <span v-else class="font-sans text-xs">{{ showSeller === 'ign' ? result.ign : result.accountName }}</span>
                </td>
              </template>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
    <button v-if="canExpandListings" class="btn self-center my-1"
      :aria-expanded="expandedListings"
      @click="expandedListings = !expandedListings">
      <template v-if="expandedListings">{{ t(':show_fewer_listings') }}</template>
      <template v-else>{{ t(':show_more_listings') }} ({{ availableListingCount }})</template>
    </button>
  </div>
  <ui-error-box class="mb-2" v-else>
    <template #name>{{ t(':error') }}</template>
    <p v-if="error.includes('JSON')">{{ t('app.leagues_failed_help') }}</p>
    <p v-else>Error: {{ error }}</p>
    <template #actions>
      <button class="btn" @click="execSearch">{{ t('Retry') }}</button>
      <button class="btn" @click="openTradeLink">{{ t('Browser') }}</button>
    </template>
  </ui-error-box>
</template>

<script lang="ts">
import { defineComponent, PropType, computed, watch, ComputedRef, Ref, shallowRef, shallowReactive, inject, readonly } from 'vue'
import { useI18nNs } from '@/web/i18n'
import UiErrorBox from '@/web/ui/UiErrorBox.vue'
import { BulkSearch, execBulkSearch, createTradeRequest, PricingResult } from './pathofexile-bulk'
import { getTradeEndpoint } from './common'
import { AppConfig } from '@/web/Config'
import { usePoeninja } from '@/web/background/Prices'
import { useLeagues } from '@/web/background/Leagues'
import { getDetailsId } from '../trends/getDetailsId'
import { ItemFilters } from '../filters/interfaces'
import { ParsedItem } from '@/parser'
import { PriceCheckWidget } from '@/web/overlay/interfaces'
import { artificialSlowdown } from './artificial-slowdown'
import OnlineFilter from './OnlineFilter.vue'
import TradeLinks from './TradeLinks.vue'
import { Host } from '@/web/background/IPC'
import { currencyIconForGame, stableCurrencyForGame } from '@/web/currency-assets'
import { tradeExchangePath } from './trade-api-paths'
import { sparklinePolyline } from '@/web/background/poe-ninja-exchange'
import type { MarketCurrency, PoeNinjaMarketSummary } from '@/web/background/poe-ninja-exchange'

const slowdown = artificialSlowdown(900)

function useBulkApi () {
  type BulkSearchExtended = Record<'xchgChaos' | 'xchgStable' | 'xchgDivine', {
    listed: Ref<BulkSearch | null>
    listedLazy: ComputedRef<readonly PricingResult[]>
  }>

  type HaveCurrency = 'divine' | 'exalted' | 'chaos'

  let searchId = 0
  const error = shallowRef<string | null>(null)
  const result = shallowRef<BulkSearchExtended | null>(null)

  async function search (item: ParsedItem, filters: ItemFilters) {
    try {
      searchId += 1
      error.value = null
      result.value = null

      const _searchId = searchId

      const game = AppConfig().game
      const stableTag: HaveCurrency = stableCurrencyForGame(game) === 'exalted' ? 'exalted' : 'divine'
      const have: HaveCurrency[] = (game === 'poe2')
        ? ['divine', 'exalted', 'chaos']
        : ['divine', 'chaos']
      const haveCurrencies = have.filter(tag => {
        if (tag === 'chaos' && item.info.refName === 'Chaos Orb') return false
        if (tag === 'divine' && item.info.refName === 'Divine Orb') return false
        if (tag === 'exalted' && item.info.refName === 'Exalted Orb') return false
        return true
      })

      const optimisticSearch = await execBulkSearch(
        item, filters, haveCurrencies, { accountName: AppConfig().accountName })
      if (_searchId === searchId) {
        result.value = {
          xchgStable: getResultsByHave(item, filters, optimisticSearch, stableTag),
          xchgChaos: getResultsByHave(item, filters, optimisticSearch, 'chaos'),
          xchgDivine: getResultsByHave(item, filters, optimisticSearch, 'divine')
        }
      }
    } catch (err) {
      const message = (err instanceof Error) ? err.message : String(err)
      if (AppConfig().game === 'poe2') {
        Host.log('error', `[Trade] PoE 2 exchange search failed ${message}`)
      }
      error.value = message
    }
  }

  function getResultsByHave (
    item: ParsedItem,
    filters: ItemFilters,
    preloaded: Array<BulkSearch | null>,
    have: HaveCurrency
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
            const otherHaves = new Set([
              result.value?.xchgStable.listed.value,
              result.value?.xchgChaos.listed.value,
              result.value?.xchgDivine.listed.value
            ].filter((value): value is BulkSearch => value != null))
            for (const otherHave of otherHaves) {
              if (otherHave.haveTag !== have) {
                otherHave.total -= _result.value.total
              }
            }
          } catch (err) {
            error.value = (err as Error).message
          }
        })()
      }

      return items.value
    })

    return { listed: _result, listedLazy }
  }

  return { error, result, search }
}

interface MarketRatio extends Pick<PricingResult, 'exchangeAmount' | 'itemAmount'> {
  id: 'market-ratio'
  marketRatio: true
}

function mergeWithMarketRatio (results: readonly PricingResult[], marketRatio: MarketRatio): Array<PricingResult | MarketRatio> {
  if (!results.length) return [marketRatio]

  const out: Array<PricingResult | MarketRatio> = [...results]
  let insertIdx = results.findIndex(result =>
    (result.exchangeAmount / result.itemAmount) >= (marketRatio.exchangeAmount / marketRatio.itemAmount))
  if (insertIdx === -1) {
    insertIdx = results.length
  }
  out.splice(insertIdx, 0, marketRatio)
  return out
}

function useMarketRatioFinder () {
  type MarketRatioMap = Record<'xchgChaos' | 'xchgStable' | 'xchgDivine', MarketRatio | undefined>

  const { selected: defaultLeague } = useLeagues()
  const { findPriceByQuery, xchgRate } = usePoeninja()
  const marketRatio = shallowRef<MarketRatioMap>({ xchgChaos: undefined, xchgStable: undefined, xchgDivine: undefined })

  function find (item: ParsedItem, filters: ItemFilters): void {
    marketRatio.value = { xchgChaos: undefined, xchgStable: undefined, xchgDivine: undefined }

    if (filters.trade.league !== defaultLeague.value?.id) return

    const detailsId = getDetailsId(item)
    const priceEntry = detailsId && findPriceByQuery(detailsId)
    if (!priceEntry) return

    let xchgChaos: MarketRatio | undefined
    if (priceEntry.chaos < ((xchgRate.value || 9999) * 1.06)) {
      let price: number
      let items: number
      if (priceEntry.chaos > 4) {
        price = priceEntry.chaos
        items = 1
      } else {
        price = (priceEntry.chaos > 1) ? 20 : 10
        items = price / priceEntry.chaos
      }
      xchgChaos = { id: 'market-ratio', marketRatio: true, exchangeAmount: price, itemAmount: items }
    }

    let xchgStable: MarketRatio | undefined
    if (xchgRate.value !== undefined) {
      let price: number
      let items: number
      if (priceEntry.chaos > (xchgRate.value * 0.94)) {
        price = priceEntry.chaos / xchgRate.value
        items = 1
      } else {
        price = (priceEntry.chaos > (xchgRate.value * 0.2)) ? 2 : 1
        items = price * (xchgRate.value / priceEntry.chaos)
      }
      xchgStable = { id: 'market-ratio', marketRatio: true, exchangeAmount: price, itemAmount: items }
    }

    marketRatio.value = { xchgChaos, xchgStable, xchgDivine: undefined }
  }

  return { marketRatio: readonly(marketRatio), find }
}

export default defineComponent({
  components: { OnlineFilter, TradeLinks, UiErrorBox },
  emits: ['reset'],
  props: {
    filters: {
      type: Object as PropType<ItemFilters>,
      required: true
    },
    item: {
      type: Object as PropType<ParsedItem>,
      required: true
    }
  },
  setup (props, ctx) {
    const widget = computed(() => AppConfig<PriceCheckWidget>('price-check')!)
    const { error, result, search } = useBulkApi()
    const { marketRatio, find: findMarketRatio } = useMarketRatioFinder()
    const { loadMarketSummary } = usePoeninja()
    const marketSummary = shallowRef<PoeNinjaMarketSummary | undefined>()
    const marketSummaryLoading = shallowRef(false)
    const marketSummaryError = shallowRef(false)
    const expandedListings = shallowRef(false)
    let marketSummarySearchId = 0

    const showBrowser = inject<(url: string) => void>('builtin-browser')!

    const selectedCurr = shallowRef<'xchgChaos' | 'xchgStable' | 'xchgDivine'>('xchgChaos')
    const isPoe2 = computed(() => AppConfig().game === 'poe2')
    const stableCurrencyIcon = computed(() => currencyIconForGame(
      AppConfig().game,
      stableCurrencyForGame(AppConfig().game)
    ))

    watch(() => props.item, (item) => {
      slowdown.reset(item)
    }, { immediate: true })

    const selectedResults = computed(() => {
      const arr = Array<PricingResult | MarketRatio | undefined>(20)
      if (!slowdown.isReady.value || !result.value) return arr

      const listed = result.value[selectedCurr.value].listedLazy.value
      const ratio = marketRatio.value[selectedCurr.value]
      const merged = (ratio !== undefined)
        ? mergeWithMarketRatio(listed.slice(0, 19), ratio)
        : listed
      arr.splice(0, merged.length, ...merged)
      return arr
    })

    const availableListingCount = computed(() =>
      selectedResults.value.filter(result => result != null && !('marketRatio' in result)).length)
    const canExpandListings = computed(() => availableListingCount.value > 5)
    const visibleResults = computed(() => {
      if (!slowdown.isReady.value || !result.value) {
        return selectedResults.value.slice(0, 5)
      }

      const rows = selectedResults.value.filter((row): row is PricingResult | MarketRatio =>
        row != null)
      if (expandedListings.value) return rows

      const firstFiveListings = new Set(
        rows.filter(row => !('marketRatio' in row)).slice(0, 5)
      )
      return rows.filter(row => 'marketRatio' in row || firstFiveListings.has(row))
    })
    const marketSparkline = computed(() =>
      marketSummary.value ? sparklinePolyline(marketSummary.value.sparkline) : '')
    const highestVolumeCurrency = computed(() => marketSummary.value?.highestVolumeCurrency)
    const mainStackValue = computed(() => {
      const summary = marketSummary.value
      return summary?.stackValues?.find(value => value.currency === summary.mainCurrency)?.value
    })

    async function reloadMarketSummary () {
      const searchId = ++marketSummarySearchId
      marketSummary.value = undefined
      marketSummaryError.value = false
      marketSummaryLoading.value = true
      try {
        const summary = await loadMarketSummary(props.item, props.filters.trade.league)
        if (searchId === marketSummarySearchId) marketSummary.value = summary
      } catch (err) {
        if (searchId === marketSummarySearchId) {
          marketSummaryError.value = true
          const message = (err instanceof Error) ? err.message : String(err)
          Host.log('error', `[Trade] PoE Ninja market summary failed ${message}`)
        }
      } finally {
        if (searchId === marketSummarySearchId) marketSummaryLoading.value = false
      }
    }

    watch(
      [() => props.item, () => props.filters.trade.league],
      () => {
        expandedListings.value = false
        reloadMarketSummary()
      },
      { immediate: true }
    )

    watch(result, () => {
      const totals: Array<{ key: typeof selectedCurr.value, total: number }> = []
      const stableTotal = result.value?.xchgStable.listed.value?.total
      const chaosTotal = result.value?.xchgChaos.listed.value?.total
      const divineTotal = result.value?.xchgDivine.listed.value?.total
      if (stableTotal != null) totals.push({ key: 'xchgStable', total: stableTotal })
      if (chaosTotal != null) totals.push({ key: 'xchgChaos', total: chaosTotal })
      if (isPoe2.value && divineTotal != null) totals.push({ key: 'xchgDivine', total: divineTotal })
      selectedCurr.value = totals.reduce(
        (best, curr) => (curr.total > best.total ? curr : best),
        { key: 'xchgChaos', total: -1 }
      ).key
    })

    function makeTradeLink (_have?: string[]) {
      const stableTag = stableCurrencyForGame(AppConfig().game) === 'exalted' ? 'exalted' : 'divine'
      const have = _have ?? [
        selectedCurr.value === 'xchgChaos'
          ? 'chaos'
          : selectedCurr.value === 'xchgDivine'
            ? 'divine'
            : stableTag
      ]
      const httpPostBody = createTradeRequest(props.filters, props.item, have)
      const httpGetQuery = { exchange: httpPostBody.query }
      const path = tradeExchangePath(AppConfig().game, props.filters.trade.league)
      return `https://${getTradeEndpoint()}/${path}?q=${JSON.stringify(httpGetQuery)}`
    }

    const { t } = useI18nNs('trade_result')

    return {
      t,
      error,
      result,
      selectedResults,
      selectedCurr,
      isPoe2,
      stableCurrencyIcon,
      marketSummary,
      marketSummaryLoading,
      marketSummaryError,
      marketSparkline,
      highestVolumeCurrency,
      mainStackValue,
      expandedListings,
      availableListingCount,
      canExpandListings,
      visibleResults,
      reloadMarketSummary,
      formatMarketValue: (value: number) => value.toLocaleString(undefined, {
        maximumSignificantDigits: 4
      }),
      marketCurrencyIcon: (currency: MarketCurrency) => currencyIconForGame(
        AppConfig().game,
        currency === 'divine' ? 'div' : currency
      ),
      marketCurrencyLabel: (currency: MarketCurrency) => ({
        exalted: 'ex',
        chaos: 'c',
        divine: 'div'
      })[currency],
      execSearch: () => {
        search(props.item, props.filters)
        findMarketRatio(props.item, props.filters)
      },
      showSeller: computed(() => widget.value.showSeller),
      makeTradeLink,
      openTradeLink () {
        showBrowser(makeTradeLink(['mirror']))
        ctx.emit('reset')
      }
    }
  }
})
</script>

<style lang="postcss" module>
.tableHeading {
  @apply sticky top-0;
  @apply bg-gray-800;
  @apply p-0 m-0;
  white-space: nowrap;

  & > div {
    @apply border-b border-gray-700;
  }
}

.accountStatus {
  width: 0.375rem;
  height: 0.375rem;
  border-radius: 100%;

  /* &.online {} */
  &.offline { @apply bg-red-600; }
  &.afk { @apply bg-orange-500; }
}

.currencyIcon {
  width: 1.75rem;
  height: 1.75rem;
  margin: -0.4375rem;
  margin-right: 0.125rem;
  filter: grayscale(1);
}

.legacyMessage {
  @apply rounded p-2 mb-3;
  @apply border border-gray-600 bg-gray-700;
  text-wrap-style: balance;
  text-align: center;
}

.marketSummary {
  @apply flex items-center justify-between gap-3 rounded border border-gray-700 bg-gray-900 px-3 py-2 mb-2;
  min-height: 3.75rem;
}

.marketConversions {
  @apply flex flex-col items-end gap-0.5 border-l border-gray-700 pl-3;
  min-width: 6rem;
}

.marketCurrencyIcon {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0 0.125rem;
}

.marketSparkline {
  width: 4rem;
  height: 1rem;
  margin-bottom: 0.25rem;

  polyline {
    fill: none;
    stroke: theme('colors.orange.400');
    stroke-width: 1.5;
    vector-effect: non-scaling-stroke;
  }
}

.marketStatus {
  @apply flex items-center justify-between rounded border border-gray-700 bg-gray-900 px-3 py-2 mb-2 text-xs text-gray-400;
}

.marketRatioRow {
  @apply bg-gray-700 !important;
  outline: 1px solid theme('colors.gray.600');
  outline-offset: -1px;
}
</style>
