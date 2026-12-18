<template>
  <div class="max-w-2xl p-4 space-y-4">
    <div class="bg-blue-950/60 border border-blue-800/60 text-blue-200 rounded-lg px-3 py-2 text-xs flex items-center gap-2">
      <i class="fas fa-info-circle text-blue-400" />
      <span>{{ t('settings.clear_hotkey') }}</span>
    </div>
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-4">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Atalhos de Teclado</h3>
        <p class="text-xs text-gray-400 mt-0.5">Configure as teclas para consultar preços, abrir o overlay e inspecionar itens.</p>
      </div>
      <div class="flex flex-col gap-3">
        <HotkeysGeneric :hotkeys="hotkeys" />
      </div>
    </section>
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center justify-between gap-4">
      <div>
        <label class="text-sm font-medium text-gray-100 block">{{ t('settings.stash_scroll') }}</label>
        <p class="text-xs text-gray-400 mt-0.5">Permite alternar abas do baú usando a roda do mouse.</p>
      </div>
      <div class="flex gap-x-4 shrink-0">
        <ui-radio v-model="stashScroll" :value="true" class="font-poe">Ctrl + MouseWheel</ui-radio>
        <ui-radio v-model="stashScroll" :value="false">{{ t('Disabled') }}</ui-radio>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
export default {
  name: 'settings.hotkeys'
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { configProp, configModelValue, _configModelValue, findWidget } from './utils'
import { PriceCheckWidget, DelveGridWidget } from '@/web/overlay/interfaces'
import { ItemCheckWidget } from '../item-check/widget.js'

import UiRadio from '@/web/ui/UiRadio.vue'
import HotkeysGeneric, { HotkeySchema } from '../settings/HotkeysGeneric.vue'

const props = defineProps(configProp())

const hotkeys = computed<HotkeySchema[]>(() => {
  const priceCheckWidget = findWidget<PriceCheckWidget>('price-check', props.config)!
  const itemCheckWidget = findWidget<ItemCheckWidget>('item-check', props.config)!
  const delveGridWidget = findWidget<DelveGridWidget>('delve-grid', props.config)!
  const isPoe2 = props.config.game === 'poe2'
  const list: HotkeySchema[] = [{
    translationKey: 'price_check.name',
    items: [{
      translationKey: 'price_check.hotkey',
      config: {
        modKey: _configModelValue(priceCheckWidget, 'hotkeyHold'),
        nonModKey: _configModelValue(priceCheckWidget, 'hotkey')
      }
    }, {
      translationKey: 'price_check.hotkey_locked',
      config: _configModelValue(priceCheckWidget, 'hotkeyLocked')
    }]
  }, {
    translationKey: 'settings.overlay',
    config: _configModelValue(props.config, 'overlayKey'),
    required: true
  }, {
    translationKey: 'item.info',
    config: _configModelValue(itemCheckWidget, 'hotkey')
  }]

  if (!isPoe2) {
    list.push({
      translationKey: 'map_check.name',
      config: _configModelValue(itemCheckWidget, 'hotkey')
    }, {
      translationKey: 'settings.delve_grid',
      config: _configModelValue(delveGridWidget, 'toggleKey')
    })
  }
  return list
})

const stashScroll = configModelValue(() => props.config, 'stashScroll')

const { t } = useI18n()
</script>
