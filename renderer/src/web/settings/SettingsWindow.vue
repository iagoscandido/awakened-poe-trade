<template>
<div>
  <div :class="$style.podium" v-if="podiumVisible">
    <div v-for="i in [2, 4, 5, 3, 1]">
      <div v-for="patron in patrons[i - 1]" :key="patron.from"
        :class="[$style.rating, $style[`rating-${patron.style}`]]"
        >{{ patron.from }}{{ (patron.months > 1) ? ` x${patron.months}` : null }}</div>
    </div>
  </div>
  <div :class="[$style.patronsHorizontal, { 'invisible': podiumVisible }]" :onMouseenter="showPodium">
    <div class="bg-gray-800 rounded p-1 justify-center text-center w-44 shrink-0 flex items-center">
      {{ t('settings.thank_you') }}
    </div>
    <div class="overflow-x-hidden whitespace-nowrap p-1 text-base">
      <span :class="$style.patronsLine">{{ patronsString[0] }}</span><br>
      <span :class="$style.patronsLine">{{ patronsString[1] }}</span>
    </div>
  </div>
  <div :class="$style.window" class="grow layout-column" :onMouseenter="hidePodium">
    <AppTitleBar @close="cancel" :title="t('settings.title')" />
    <div class="flex grow min-h-0">
      <aside class="bg-gray-900 border-r border-gray-800 flex flex-col shrink-0" style="width: 14.5rem;">
        <div v-if="configClone" class="p-3 border-b border-gray-800 space-y-2.5">
          <div>
            <div class="text-xs uppercase tracking-wider text-gray-500 mb-1.5 font-semibold">{{ t('settings.active_profile') }}</div>
            <div class="grid grid-cols-2 gap-1 bg-gray-800 p-1 rounded">
              <button
                type="button"
                @click="selectGame('poe1')"
                :class="[$style.gameBtn, { [$style.gameBtnActive]: configClone.game === 'poe1' }]"
              >PoE 1</button>
              <button
                type="button"
                @click="selectGame('poe2')"
                :class="[$style.gameBtn, { [$style.gameBtnActivePoe2]: configClone.game === 'poe2' }]"
              >PoE 2</button>
            </div>
          </div>
          <div class="relative">
            <i class="fas fa-search absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-500 pointer-events-none" />
            <input
              v-model.trim="searchQuery"
              type="text"
              :placeholder="t('settings.search_placeholder')"
              class="w-full bg-gray-800 text-gray-200 placeholder-gray-500 text-xs rounded pl-7 pr-6 py-1.5 border border-gray-700 focus:border-gray-500 focus:outline-none"
            >
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs"
            ><i class="fas fa-times" /></button>
          </div>
        </div>
        <nav class="flex-1 overflow-y-auto px-2 py-2 space-y-3">
          <div v-for="section of filteredSections" :key="section.label" class="space-y-0.5">
            <div v-if="section.label" class="px-2 pb-1 text-xs uppercase tracking-wider text-gray-500 font-semibold">
              {{ section.label }}
            </div>
            <button
              v-for="item of section.items"
              :key="item.id"
              type="button"
              :disabled="item.disabled"
              @click="!item.disabled && item.select()"
              :class="[$style['menu-item'], { [$style['active']]: item.isSelected, 'opacity-50 cursor-not-allowed': item.disabled }]"
            >
              <i :class="['fas', item.icon, 'w-4 text-center text-xs shrink-0']" />
              <span class="truncate flex-1">{{ item.name }}</span>
              <span v-if="item.disabled" class="text-xs text-gray-500">{{ t('settings.coming_soon_poe2') }}</span>
            </button>
          </div>
          <div v-if="!filteredSections.length" class="px-2 py-4 text-xs text-gray-500 text-center">
            {{ t('settings.no_section_found') }}
          </div>
        </nav>
        <div class="p-2 border-t border-gray-800">
          <button v-if="totalMenuItems >= 4"
            type="button"
            :class="$style['quit-btn']" @click="quit">
            <i class="fas fa-power-off mr-1.5 text-xs" />{{ t('app.quit') }}
          </button>
        </div>
      </aside>
      <div class="text-gray-100 grow layout-column bg-gray-900 min-w-0">
        <div class="grow overflow-y-auto bg-gray-800 px-2 py-2">
          <component v-if="configClone"
            :is="selectedComponent" :config="configClone" :configWidget="configWidget" />
        </div>
        <div class="border-t bg-gray-900 border-gray-700 px-4 py-2.5 flex items-center justify-between gap-x-3">
          <div class="text-xs text-gray-400 flex items-center gap-2">
            <span v-if="configClone" class="inline-flex items-center px-2 py-0.5 rounded bg-gray-800 border border-gray-700 text-gray-300">
              {{ configClone.game === 'poe2' ? 'Path of Exile 2' : 'Path of Exile 1' }}
            </span>
            <span v-if="hasUnsavedChanges" class="text-orange-400">{{ t('settings.unsaved_changes') }}</span>
          </div>
          <div class="flex items-center gap-x-2">
            <button type="button" @click="cancel" class="px-3.5 py-1.5 rounded text-sm text-gray-300 hover:bg-gray-800">{{ t('Cancel') }}</button>
            <button type="button" @click="save" class="px-4 py-1.5 rounded text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white">{{ t('Save') }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</template>

<script lang="ts">
import { defineComponent, shallowRef, computed, Component, PropType, nextTick, inject, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { AppConfig, updateConfig, saveConfig, pushHostConfig, switchGame, Config } from '@/web/Config'
import { APP_PATRONS } from '@/assets/data'
import { Host } from '@/web/background/IPC'
import type { Widget, WidgetManager, WidgetSpec } from '@/web/overlay/interfaces'
import AppTitleBar from '@/web/ui/AppTitlebar.vue'
import SettingsHotkeys from './hotkeys.vue'
import SettingsChat from './chat.vue'
import SettingsGeneral from './general.vue'
import SettingsAbout from './about.vue'
import SettingsPricecheck from '../price-check/settings-price-check.vue'
import SettingsItemcheck from '../item-check/settings-item-check.vue'
import SettingsDebug from './debug.vue'
import SettingsMaps from '../map-check/settings-maps.vue'
import SettingsStashSearch from '../stash-search/stash-search-editor.vue'
import SettingsStopwatch from '../stopwatch/settings-stopwatch.vue'
import SettingsCurrencyTicker from '../currency-ticker/settings-currency-ticker.vue'
import SettingsItemSearch from '../item-search/settings-item-search.vue'

function shuffle<T> (array: T[]): T[] {
  let currentIndex = array.length
  while (currentIndex !== 0) {
    const randomIndex = Math.floor(Math.random() * currentIndex)
    currentIndex--;
    [array[currentIndex], array[randomIndex]] =
      [array[randomIndex], array[currentIndex]]
  }
  return array
}

function quit () {
  Host.sendEvent({
    name: 'CLIENT->MAIN::user-action',
    payload: { action: 'quit' }
  })
}

export default defineComponent({
  widget: {
    type: 'settings',
    instances: 'single',
    initInstance: () => {
      return {
        wmId: 0,
        wmType: 'settings',
        wmTitle: '{icon=fa-cog}',
        wmWants: 'hide',
        wmZorder: 'exclusive',
        wmFlags: ['invisible-on-blur', 'ignore-ui-visibility']
      }
    }
  } satisfies WidgetSpec,
  components: { AppTitleBar },
  props: {
    config: {
      type: Object as PropType<Widget>,
      required: true
    }
  },
  setup (props) {
    const wm = inject<WidgetManager>('wm')!
    const { t } = useI18n()

    nextTick(() => {
      props.config.wmWants = 'hide'
    })

    const selectedComponent = shallowRef<Component>(SettingsGeneral)
    const searchQuery = shallowRef('')

    const podiumVisible = shallowRef(false)
    const patrons = shallowRef<Array<typeof APP_PATRONS['sources']>>([])

    const configClone = shallowRef<Config | null>(null)
    const initialSnapshot = shallowRef('')
    watch(() => props.config.wmWants, (wmWants) => {
      if (wmWants === 'show') {
        const snapshot = JSON.stringify(AppConfig())
        initialSnapshot.value = snapshot
        configClone.value = reactive(JSON.parse(snapshot))
        searchQuery.value = ''
        patrons.value = [1, 2, 3, 4, 5].map(i =>
          shuffle(APP_PATRONS.sources.filter(row => row.style === i))
        )
      } else {
        configClone.value = null
        initialSnapshot.value = ''
        if (selectedWmId.value != null) {
          selectedWmId.value = null
          selectedComponent.value = SettingsGeneral
        }
        podiumVisible.value = false
      }
    })

    const hasUnsavedChanges = computed(() => {
      if (!configClone.value || !initialSnapshot.value) return false
      return JSON.stringify(configClone.value) !== initialSnapshot.value
    })

    const selectedWmId = shallowRef<number | null>(null)
    const configWidget = computed(() => configClone.value?.widgets.find(w => w.wmId === selectedWmId.value))

    watch(() => props.config.wmFlags, (wmFlags) => {
      const flagStr = wmFlags.find(flag => flag.startsWith('settings::widget='))
      if (flagStr) {
        const _wmId = Number(flagStr.split('=')[1])
        const _widget = wm.widgets.value.find(w => w.wmId === _wmId)!
        selectedWmId.value = _wmId
        selectedComponent.value = menuByType(_widget.wmType)[0][0]
        wm.setFlag(props.config.wmId, flagStr, false)
      }
    }, { deep: true })

    const filteredSections = computed(() => {
      const q = searchQuery.value.toLowerCase()
      const isPoe2 = configClone.value?.game === 'poe2'
      return menuSectionsByType(configWidget.value?.wmType)
        .map(section => ({
          label: section.labelKey ? t(section.labelKey) : '',
          items: section.items
            .map(entry => ({
              id: entry.id,
              icon: entry.icon,
              name: t(entry.component.name!),
              keywords: entry.keywords,
              disabled: Boolean(isPoe2 && entry.poe1Only),
              select () { selectedComponent.value = entry.component },
              isSelected: (selectedComponent.value === entry.component)
            }))
            .filter(item =>
              !q ||
              item.name.toLowerCase().includes(q) ||
              item.keywords.includes(q)
            )
        }))
        .filter(section => section.items.length > 0)
    })

    const totalMenuItems = computed(() =>
      menuSectionsByType(configWidget.value?.wmType)
        .reduce((acc, s) => acc + s.items.length, 0)
    )

    return {
      t,
      save () {
        updateConfig(configClone.value!)
        saveConfig()
        pushHostConfig()

        wm.hide(props.config.wmId)
      },
      cancel () {
        wm.hide(props.config.wmId)
      },
      selectGame (game: 'poe1' | 'poe2') {
        if (!configClone.value || configClone.value.game === game) return
        configClone.value.game = game
        switchGame(game)
        configClone.value.windowTitle = AppConfig().windowTitle
        configClone.value.leagueId = AppConfig().leagueId
      },
      quit,
      searchQuery,
      filteredSections,
      totalMenuItems,
      hasUnsavedChanges,
      selectedComponent,
      configClone,
      configWidget,
      patrons,
      patronsString: computed(() => {
        return [true, false].map(firstHalf => {
          return patrons.value.flatMap(tier => {
            const half = Math.ceil(tier.length / 2)
            tier = (firstHalf) ? tier.slice(0, half) : tier.slice(half)
            return tier.map(e => e.from)
          }).reverse().join(' • ')
        })
      }),
      podiumVisible,
      showPodium () { podiumVisible.value = true },
      hidePodium () { podiumVisible.value = false }
    }
  }
})

interface IMenuEntry {
  id: string
  icon: string
  keywords: string
  component: Component
  poe1Only?: boolean
}

interface IMenuSection {
  labelKey: string
  items: IMenuEntry[]
}

function menuByType (type?: string): Component[][] {
  return menuSectionsByType(type).map(s => s.items.map(i => i.component))
}

function menuSectionsByType (type?: string): IMenuSection[] {
  switch (type) {
    case 'stash-search':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'stash', icon: 'fa-box-open', keywords: 'stash search', component: SettingsStashSearch }] }]
    case 'timer':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'timer', icon: 'fa-stopwatch', keywords: 'timer stopwatch', component: SettingsStopwatch }] }]
    case 'currency-ticker':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'ticker', icon: 'fa-exchange-alt', keywords: 'currency ticker cambio divine exalted', component: SettingsCurrencyTicker }] }]
    case 'item-check':
      return [{
        labelKey: 'settings.section_widget',
        items: [
          { id: 'item-check', icon: 'fa-search', keywords: 'item check', component: SettingsItemcheck },
          { id: 'maps', icon: 'fa-map', keywords: 'maps waystones', component: SettingsMaps, poe1Only: true }
        ]
      }]
    case 'price-check':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'price-check', icon: 'fa-coins', keywords: 'price check trade dps', component: SettingsPricecheck }] }]
    case 'item-search':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'item-search', icon: 'fa-list', keywords: 'item search', component: SettingsItemSearch }] }]
    default:
      return [
        {
          labelKey: 'settings.section_essential',
          items: [
            { id: 'general', icon: 'fa-sliders-h', keywords: 'geral general game league liga poe1 poe2 language idioma', component: SettingsGeneral },
            { id: 'hotkeys', icon: 'fa-keyboard', keywords: 'hotkeys atalhos teclas shortcut', component: SettingsHotkeys },
            { id: 'price-check', icon: 'fa-coins', keywords: 'price check trade dps tier filtro moeda currency', component: SettingsPricecheck }
          ]
        },
        {
          labelKey: 'settings.section_tools',
          items: [
            { id: 'item-check', icon: 'fa-search', keywords: 'item check wiki poedb', component: SettingsItemcheck },
            { id: 'maps', icon: 'fa-map', keywords: 'maps mapas waystones mods', component: SettingsMaps, poe1Only: true },
            { id: 'chat', icon: 'fa-comment-dots', keywords: 'chat comandos whisper', component: SettingsChat }
          ]
        },
        {
          labelKey: 'settings.section_system',
          items: [
            { id: 'debug', icon: 'fa-bug', keywords: 'debug log logs', component: SettingsDebug },
            { id: 'about', icon: 'fa-info-circle', keywords: 'about sobre versao version', component: SettingsAbout }
          ]
        }
      ]
  }
}
</script>

<style lang="postcss" module>
.window {
  position: absolute;
  top: 0; bottom: 0; left: 0; right: 0;
  margin: auto;
  max-width: 64rem;
  max-height: min(46rem, 92vh);
  overflow: hidden;
  @apply bg-gray-800 border border-gray-700 shadow-2xl;
  @apply rounded;
  &:global {
    animation-name: slideInDown;
    animation-duration: 0.35s;
  }
}

.gameBtn {
  @apply text-xs font-medium py-1 rounded text-gray-400 transition-colors;
  &:hover {
    @apply text-gray-100;
  }
}
.gameBtnActive {
  @apply bg-gray-700 text-white shadow-sm;
}
.gameBtnActivePoe2 {
  @apply bg-orange-600 text-white shadow-sm;
}

.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-align: left;
  @apply px-2.5 py-2 text-sm;
  line-height: 1.2;
  @apply text-gray-400;
  @apply rounded transition-colors;

  &:hover {
    @apply text-gray-100 bg-gray-800;
  }

  &.active {
    @apply text-white bg-gray-800 font-medium;
  }
}

.quit-btn {
  width: 100%;
  @apply text-gray-400 text-xs;
  @apply border border-gray-800;
  @apply py-1.5 px-2 rounded transition-colors;

  &:hover {
    @apply text-red-400 border-red-500 bg-gray-800;
  }
}

.patronsHorizontal {
  @apply bg-gray-900 p-1 rounded gap-1;
  position: absolute;
  top: 40rem; left: 0; right: 0;
  margin: 0 auto;
  max-width: 50rem;
  display: flex;
  &:global {
    animation-name: slideInDown;
    animation-duration: 1s;
  }
}

@keyframes slide {
  0% { transform: translate(0%, 0); }
  4% { transform: translate(0%, 0); }
  100% { transform: translate(-99%, 0); }
}
.patronsLine {
  display: inline-block;
  animation: slide 64s linear infinite;
}

.podium {
  display: flex;
  position: absolute;
  top: auto;
  bottom: max(0px, calc((100% - 38rem) / 2 - 10rem));
  align-items: flex-end;
  width: 100%;
  justify-content: center;
  @apply gap-4 p-4;
  &:global {
    animation-name: fadeIn;
    animation-duration: 1.5s;
  }
}
.podium > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  min-width: min-content;
}
.podium > div:nth-child(1) { max-width: 18rem; }
.podium > div:nth-child(2) { max-width: 16rem; }
.podium > div:nth-child(3) { flex-direction: column; align-items: center; }
.podium > div:nth-child(4) { max-width: 24rem; }
.podium > div:nth-child(5) { max-width: 18rem; }

.rating {
  min-width: 3rem;
  text-align: center;
  white-space: nowrap;
  @apply px-1 border;
}
.rating-1 {
  background-color: rgb(0, 0, 0);
  color: rgb(190, 178, 135);
  border-color: currentColor;
  @apply text-base;
}
.rating-2 {
  background-color: rgb(210, 178, 135);
  color: rgb(0, 0, 0);
  border-color: currentColor;
  @apply text-lg;
}
.rating-3 {
  background-color: rgb(213, 159, 0);
  color: rgb(0, 0, 0);
  border-color: currentColor;
  @apply text-lg;
}
.rating-4 {
  background-color: rgb(240, 90, 35);
  color: rgb(255, 255, 255);
  border-color: currentColor;
  @apply text-xl;
}
.rating-5 {
  background-color: rgb(255, 255, 255);
  color: rgb(255, 0, 0);
  border-color: currentColor;
  @apply text-2xl;
}
</style>
