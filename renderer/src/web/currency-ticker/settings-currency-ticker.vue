<template>
  <div class="max-w-2xl p-4 space-y-4">
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Exibição do Widget</h3>
        <p class="text-xs text-gray-400 mt-0.5">Cotações atualizadas automaticamente via poe.ninja para a liga ativa.</p>
      </div>
      <div>
        <div class="mb-1.5 text-sm">Orientação</div>
        <div class="flex gap-4">
          <ui-radio v-model="configWidget.orientation" value="horizontal">Horizontal</ui-radio>
          <ui-radio v-model="configWidget.orientation" value="vertical">Vertical</ui-radio>
        </div>
      </div>
      <ui-checkbox v-model="showTrend">Mostrar variação dos últimos 7 dias (%)</ui-checkbox>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Pares de Câmbio</h3>
        <p class="text-xs text-gray-400 mt-0.5">Escolha quais conversões de moeda ficam fixadas no overlay.</p>
      </div>
      <div class="flex flex-col gap-2">
        <div v-for="(pair, idx) in configWidget.pairs" :key="idx" class="flex items-center gap-2">
          <span class="text-gray-400 text-sm w-4 text-center">1</span>
          <select v-model="pair.from" class="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 text-sm flex-1">
            <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
          </select>
          <span class="text-gray-400 text-xs">para</span>
          <select v-model="pair.to" class="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 text-sm flex-1">
            <option v-for="c in currencies" :key="c" :value="c">{{ c }}</option>
          </select>
          <button type="button" @click="removePair(idx)"
            class="px-2.5 py-1.5 rounded bg-gray-800 hover:bg-red-900/60 border border-gray-700 text-gray-300 text-xs">Remover</button>
        </div>
      </div>
      <button type="button" @click="addPair"
        class="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-100 text-xs font-medium">+ Adicionar par</button>
    </section>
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
