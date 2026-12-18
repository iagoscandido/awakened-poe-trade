<template>
  <widget :config="config" :hideable="false" :removable="false" move-handles="corners" v-slot="{ isEditing }">
    <div class="bg-gray-900 border border-gray-700 rounded-lg shadow-2xl px-2 py-1.5">
      <div class="flex items-center gap-1.5 text-sm">
        <div class="flex items-center gap-1.5 pr-2 border-r border-gray-700 shrink-0 select-none">
          <span
            class="px-1.5 py-0.5 rounded text-xs font-semibold"
            :class="isPoe2 ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-200'"
          >{{ isPoe2 ? 'PoE 2' : 'PoE 1' }}</span>
          <span v-if="leagueName" class="text-xs text-gray-400 max-w-32 truncate">{{ leagueName }}</span>
        </div>

        <div v-if="!isEditing" class="relative flex items-center shrink-0">
          <i class="fas fa-coins text-xs text-blue-200 absolute left-2.5 pointer-events-none" />
          <textarea
            class="pl-7 pr-2 py-1 bg-blue-600 hover:bg-blue-500 focus:bg-blue-700 text-white placeholder-blue-100 rounded text-xs font-medium resize-none block w-40 focus:outline-none transition-colors"
            rows="1"
            spellcheck="false"
            :placeholder="t(':price_check')"
            @input="handleItemPaste"
          ></textarea>
        </div>

        <div class="flex items-center gap-1">
          <template v-for="widget in dockWidgets" :key="widget.wmId">
            <button
              type="button"
              :disabled="widget.isDisabledForGame"
              :title="widget.isDisabledForGame ? t(':coming_soon_poe2') : (widget.title ?? '')"
              @click="!widget.isDisabledForGame && toggle(widget)"
              class="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs leading-none whitespace-nowrap border transition-colors"
              :class="widget.isDisabledForGame
                ? 'bg-gray-800/40 border-gray-800 text-gray-500 opacity-50 cursor-not-allowed'
                : (widget.wmWants === 'show'
                    ? 'bg-gray-700 border-gray-500 text-white'
                    : 'bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700 hover:text-white')"
            >
              <i v-if="widget.icon" class="fas text-xs" :class="widget.icon" />
              <span v-if="widget.title">{{ widget.title }}</span>
            </button>
          </template>
        </div>

        <div class="flex items-center gap-1 pl-1.5 border-l border-gray-700 shrink-0">
          <ui-popover>
            <template #target>
              <button
                type="button"
                :title="t(':add_tooltip')"
                class="w-7 h-7 flex items-center justify-center rounded bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 hover:text-white text-xs transition-colors"
              ><i class="fas fa-plus" /></button>
            </template>
            <template #content>
              <div class="flex flex-col gap-0.5 text-xs min-w-44 p-1 text-gray-900">
                <div class="text-gray-500 uppercase tracking-wider font-semibold px-2 py-1 select-none whitespace-nowrap">{{ t(':add') }}</div>
                <button
                  v-for="spec in instantiableWidgets"
                  :key="spec.type"
                  type="button"
                  :disabled="isSpecDisabled(spec.type)"
                  class="flex items-center justify-between gap-3 text-left rounded px-2 py-1.5 whitespace-nowrap transition-colors"
                  :class="isSpecDisabled(spec.type)
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-900 font-medium hover:bg-gray-200'"
                  @click="!isSpecDisabled(spec.type) && createOfType(spec.type)"
                >
                  <span>{{ t(spec.trNameKey ?? spec.type) }}</span>
                  <span v-if="isSpecDisabled(spec.type)" class="text-xs text-gray-400">{{ t(':coming_soon') }}</span>
                </button>
              </div>
            </template>
          </ui-popover>

          <button
            v-if="settingsWidget"
            type="button"
            :title="t('settings.general')"
            @click="toggle(settingsWidget)"
            class="flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs leading-none border transition-colors"
            :class="settingsWidget.wmWants === 'show'
              ? 'bg-gray-700 border-gray-500 text-white'
              : 'bg-gray-800 border-gray-700 text-gray-200 hover:bg-gray-700 hover:text-white'"
          >
            <i class="fas fa-cog text-xs" />
            <span>{{ t(':config') }}</span>
          </button>
        </div>
      </div>

      <div v-if="isEditing" class="text-gray-200 px-1 pt-2 text-xs whitespace-nowrap">
        <ui-toggle v-model="config.alwaysShow">{{ t(':always_show') }}</ui-toggle>
      </div>
    </div>
  </widget>
</template>

<script lang="ts">
import { defineComponent, PropType, computed, inject } from 'vue'
import UiToggle from '@/web/ui/UiToggle.vue'
import UiPopover from '@/web/ui/Popover.vue'
import { Widget as IWidget, WidgetManager, WidgetMenu, WidgetSpec } from './interfaces'
import { registry } from './widget-registry'
import { Host } from '@/web/background/IPC'
import { AppConfig } from '@/web/Config'
import { useLeagues } from '@/web/background/Leagues'
import Widget from './Widget.vue'
import { useI18nNs } from '@/web/i18n'

const POE2_UNIMPLEMENTED_WIDGET_TYPES = new Set([
  'stash-search',
  'image-strip',
  'delve-grid'
])

export default defineComponent({
  widget: {
    type: 'menu',
    instances: 'single',
    initInstance: (): WidgetMenu => {
      return {
        wmId: 0,
        wmType: 'menu',
        wmTitle: '',
        wmWants: 'show',
        wmZorder: 1,
        wmFlags: ['invisible-on-blur', 'menu::skip'],
        anchor: {
          pos: 'tl',
          x: 5,
          y: 5
        },
        alwaysShow: false
      }
    }
  } satisfies WidgetSpec,
  components: { Widget, UiToggle, UiPopover },
  props: {
    config: {
      type: Object as PropType<WidgetMenu>,
      required: true
    }
  },
  setup (props) {
    const wm = inject<WidgetManager>('wm')!
    const leagues = useLeagues()
    const isPoe2 = computed(() => AppConfig().game === 'poe2')
    const leagueName = computed(() => leagues.selectedId.value)

    function isSpecDisabled (wmType: string): boolean {
      return isPoe2.value && POE2_UNIMPLEMENTED_WIDGET_TYPES.has(wmType)
    }

    const parsedWidgets = computed(() => {
      return wm.widgets.value.filter(widget =>
        !widget.wmFlags.includes('menu::skip') &&
        (props.config.alwaysShow || (widget.wmWants === 'hide') || widget.wmType === 'settings')
      ).map((widget) => {
        const regexMatch = widget.wmTitle
          .match(/^(?:\{icon=(?<icon>[^}]+)\}\s*)?(?<title>.*)$/)
        return {
          wmId: widget.wmId,
          wmType: widget.wmType,
          wmWants: widget.wmWants,
          title: regexMatch?.groups!.title ||
            ((!regexMatch?.groups!.icon) ? `#${widget.wmId}` : undefined),
          icon: regexMatch?.groups!.icon,
          isDisabledForGame: isSpecDisabled(widget.wmType)
        }
      })
    })

    const settingsWidget = computed(() =>
      parsedWidgets.value.find(w => w.wmType === 'settings')
    )

    const dockWidgets = computed(() =>
      parsedWidgets.value.filter(w => w.wmType !== 'settings')
    )

    const { t } = useI18nNs('widget_menu')

    return {
      t,
      isPoe2,
      leagueName,
      dockWidgets,
      settingsWidget,
      isSpecDisabled,
      instantiableWidgets: computed(() => {
        return registry.widgets
          .filter(({ widget }) => widget.instances === 'multi')
          .map(({ widget }) => widget)
      }),
      createOfType (type: string) {
        wm.create(type)
      },
      toggle (widget: Pick<IWidget, 'wmId' | 'wmWants'>) {
        if (widget.wmWants === 'hide') {
          wm.show(widget.wmId)
        } else {
          wm.hide(widget.wmId)
        }
      },
      handleItemPaste (e: Event) {
        const target = e.target as HTMLInputElement
        const inputRect = target.getBoundingClientRect()
        Host.selfDispatch({
          name: 'MAIN->CLIENT::item-text',
          payload: {
            clipboard: target.value,
            position: {
              x: window.screenX + inputRect.x + inputRect.width / 2,
              y: window.screenY + inputRect.y + inputRect.height / 2
            },
            focusOverlay: true,
            target: 'price-check'
          }
        })
        target.value = ''
      }
    }
  }
})
</script>
