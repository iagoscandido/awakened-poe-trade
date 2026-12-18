<template>
  <div class="max-w-2xl p-4 space-y-4">
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">{{ t('settings.ticker_display_title') }}</h3>
        <p class="text-xs text-gray-400 mt-0.5">{{ t('settings.ticker_display_desc') }}</p>
      </div>
      <div>
        <div class="mb-1.5 text-sm">{{ t('settings.ticker_orientation') }}</div>
        <div class="flex gap-4">
          <ui-radio v-model="configWidget.orientation" value="horizontal">Horizontal</ui-radio>
          <ui-radio v-model="configWidget.orientation" value="vertical">Vertical</ui-radio>
        </div>
      </div>
      <ui-checkbox v-model="showTrend">{{ t('settings.ticker_show_trend') }}</ui-checkbox>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">{{ t('settings.ticker_pairs_title') }}</h3>
        <p class="text-xs text-gray-400 mt-0.5">{{ t('settings.ticker_pairs_desc') }}</p>
      </div>
      <div class="flex flex-col gap-2">
        <div v-for="(pair, idx) in configWidget.pairs" :key="idx" class="flex items-center gap-2">
          <span class="text-gray-400 text-sm w-4 text-center">1</span>
          <select v-model="pair.from" class="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 text-sm flex-1">
            <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
          </select>
          <span class="text-gray-400 text-xs">{{ t('settings.ticker_to') }}</span>
          <select v-model="pair.to" class="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 text-sm flex-1">
            <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
          </select>
          <button type="button" @click="removePair(idx)"
            class="px-2.5 py-1.5 rounded bg-gray-800 hover:bg-red-900/60 border border-gray-700 text-gray-300 text-xs">{{ t('settings.ticker_remove') }}</button>
        </div>
      </div>
      <button type="button" @click="addPair"
        class="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-100 text-xs font-medium">{{ t('settings.ticker_add_pair') }}</button>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import UiRadio from '@/web/ui/UiRadio.vue'
import UiCheckbox from '@/web/ui/UiCheckbox.vue'
import { configProp } from '../settings/utils'
import { ICurrencyTickerWidget, TICKER_CURRENCIES } from './widget'

export default defineComponent({
  name: 'Currency Ticker',
  components: { UiRadio, UiCheckbox },
  props: configProp<ICurrencyTickerWidget>(),
  setup (props) {
    const { t } = useI18n()
    const showTrend = computed<boolean>({
      get () { return props.configWidget.showTrend !== false },
      set (val) { props.configWidget.showTrend = val }
    })

    function addPair () {
      props.configWidget.pairs.push({ from: 'Divine Orb', to: 'Exalted Orb' })
    }

    function removePair (idx: number) {
      props.configWidget.pairs.splice(idx, 1)
    }

    return {
      t,
      showTrend,
      currencies: TICKER_CURRENCIES,
      addPair,
      removePair
    }
  }
})
</script>
