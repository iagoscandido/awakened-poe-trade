<template>
  <widget :config="config" move-handles="center" :inline-edit="false" :hideable="false">
    <div class="widget-default-style p-1.5 bg-gray-900/85 border border-gray-700 rounded shadow">
      <div class="flex gap-2 items-center" :class="config.orientation === 'vertical' ? 'flex-col items-stretch' : 'flex-row'">
        <div v-for="(entry, idx) in rates" :key="idx"
          class="flex items-center gap-1.5 px-2 py-0.5 rounded bg-gray-800/90 text-gray-100 text-sm whitespace-nowrap tabular-nums">
          <span class="text-gray-400">1</span>
          <img v-if="entry.fromIcon" :src="entry.fromIcon" :alt="entry.from" class="w-4 h-4">
          <span v-else class="text-xs">{{ entry.fromShort }}</span>
          <span class="text-gray-500">=</span>
          <span class="font-semibold text-white">{{ entry.rateText }}</span>
          <img v-if="entry.toIcon" :src="entry.toIcon" :alt="entry.to" class="w-4 h-4">
          <span v-else class="text-xs">{{ entry.toShort }}</span>
        </div>
      </div>
    </div>
  </widget>
</template>

<script lang="ts">
import { defineComponent, PropType, inject, computed, onMounted } from 'vue'
import Widget from '../overlay/Widget.vue'
import { WidgetManager, WidgetSpec } from '../overlay/interfaces'
import { AppConfig } from '@/web/Config'
import { getGameAdapter } from '@/games'
import { usePoeninja, displayRounding } from '@/web/background/Prices'
import { ICurrencyTickerWidget, defaultPairsForGame } from './widget'

const CURRENCY_KEY_BY_NAME: Record<string, string> = {
  'Divine Orb': 'divine',
  'Exalted Orb': 'exalted',
  'Chaos Orb': 'chaos'
}

/**
 * Resolves a currency's relative value from `usePoeninja()`.
 * @param name - Canonical currency name.
 * @param fallbackPrimaryName - Fallback base currency when not listed in `poe.ninja` (PoE 1 Chaos Orb).
 * @param findPriceByQuery - Lookup helper from `usePoeninja()`.
 * @returns Numeric value in the active `poe.ninja` primary unit, or `undefined`.
 */
function resolvePrimaryValue (
  name: string,
  fallbackPrimaryName: string,
  findPriceByQuery: ReturnType<typeof usePoeninja>['findPriceByQuery']
): number | undefined {
  const entry = findPriceByQuery({ ns: 'ITEM', name, variant: undefined })
  if (entry != null && entry.chaos > 0) return entry.chaos
  if (name === fallbackPrimaryName) return 1
  return undefined
}

export default defineComponent({
  widget: {
    type: 'currency-ticker',
    instances: 'multi',
    trNameKey: 'Currency Ticker'
  } satisfies WidgetSpec,
  components: { Widget },
  props: {
    config: {
      type: Object as PropType<ICurrencyTickerWidget>,
      required: true
    }
  },
  setup (props) {
    const wm = inject<WidgetManager>('wm')!
    const { findPriceByQuery, queuePricesFetch, initialLoading, xchgRate } = usePoeninja()

    if (props.config.wmFlags[0] === 'uninitialized') {
      props.config.anchor = {
        pos: 'tc',
        x: 50,
        y: 2
      }
      props.config.orientation = 'horizontal'
      props.config.pairs = defaultPairsForGame(AppConfig().game)
      wm.show(props.config.wmId)
    }
    props.config.wmFlags = []

    onMounted(() => {
      queuePricesFetch()
    })

    const rates = computed(() => {
      // Track reactive refs so rates recompute when poe.ninja finishes loading
      const loading = initialLoading()
      const hasRate = xchgRate.value != null
      const adapter = getGameAdapter(AppConfig().game)
      const primaryName = (adapter.primaryCurrencyId === 'exalted') ? 'Exalted Orb' : 'Chaos Orb'

      return (props.config.pairs ?? []).map(pair => {
        const fromVal = resolvePrimaryValue(pair.from, primaryName, findPriceByQuery)
        const toVal = resolvePrimaryValue(pair.to, primaryName, findPriceByQuery)
        const rate = (fromVal != null && toVal != null && toVal > 0)
          ? fromVal / toVal
          : undefined

        const fromKey = CURRENCY_KEY_BY_NAME[pair.from]
        const toKey = CURRENCY_KEY_BY_NAME[pair.to]

        return {
          from: pair.from,
          to: pair.to,
          fromShort: pair.from.replace(' Orb', ''),
          toShort: pair.to.replace(' Orb', ''),
          fromIcon: fromKey ? adapter.getCurrencyIcon(fromKey) : undefined,
          toIcon: toKey ? adapter.getCurrencyIcon(toKey) : undefined,
          rateText: (rate != null) ? displayRounding(rate) : (loading && !hasRate ? '...' : '?')
        }
      })
    })

    return { rates }
  }
})
</script>
