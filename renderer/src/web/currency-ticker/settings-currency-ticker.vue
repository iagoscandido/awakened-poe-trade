<template>
  <div class="max-w-md p-2">
    <div class="mb-4">
      <div class="mb-1">Orientation</div>
      <div class="flex gap-4">
        <ui-radio v-model="configWidget.orientation" value="horizontal">Horizontal</ui-radio>
        <ui-radio v-model="configWidget.orientation" value="vertical">Vertical</ui-radio>
      </div>
    </div>
    <ui-checkbox class="mb-4" v-model="showTrend">Show 7-day trend (%)</ui-checkbox>
    <div class="mb-2">Exchange Pairs</div>
    <div class="flex flex-col gap-2 mb-3">
      <div v-for="(pair, idx) in configWidget.pairs" :key="idx" class="flex items-center gap-2">
        <span class="text-gray-400 text-sm">1</span>
        <select v-model="pair.from" class="p-1 rounded bg-gray-700 text-sm flex-1">
          <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
        </select>
        <span class="text-gray-400 text-sm">to</span>
        <select v-model="pair.to" class="p-1 rounded bg-gray-700 text-sm flex-1">
          <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
        </select>
        <button type="button" @click="removePair(idx)"
          class="px-2 py-1 rounded bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs">Remove</button>
      </div>
    </div>
    <button type="button" @click="addPair"
      class="px-3 py-1 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm">+ Add pair</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import UiRadio from '@/web/ui/UiRadio.vue'
import UiCheckbox from '@/web/ui/UiCheckbox.vue'
import { configProp } from '../settings/utils'
import { ICurrencyTickerWidget, TICKER_CURRENCIES } from './widget'

export default defineComponent({
  name: 'Currency Ticker',
  components: { UiRadio, UiCheckbox },
  props: configProp<ICurrencyTickerWidget>(),
  setup (props) {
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
      showTrend,
      currencies: TICKER_CURRENCIES,
      addPair,
      removePair
    }
  }
})
</script>
