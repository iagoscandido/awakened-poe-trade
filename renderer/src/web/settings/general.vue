<template>
  <div class="max-w-2xl p-4 space-y-4">
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Jogo e Idioma</h3>
        <p class="text-xs text-gray-400 mt-0.5">Cada jogo mantém seu próprio perfil de configurações, liga, widgets e atalhos.</p>
      </div>
      <div>
        <div class="flex items-center gap-2 mb-1.5 text-sm">
          <span>Game</span>
          <span class="text-xs bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded px-1.5 py-0.5">{{ t('Restart required') }}</span>
        </div>
        <div class="inline-flex rounded bg-gray-800 p-1 gap-1 border border-gray-700">
          <button type="button" @click="game = 'poe1'"
            class="px-3.5 py-1.5 rounded text-xs font-medium transition-colors"
            :class="game === 'poe1' ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-gray-200'">Path of Exile 1</button>
          <button type="button" @click="game = 'poe2'"
            class="px-3.5 py-1.5 rounded text-xs font-medium transition-colors"
            :class="game === 'poe2' ? 'bg-orange-600 text-white' : 'text-white/70 hover:text-white'">Path of Exile 2</button>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4 pt-1">
        <div>
          <div class="mb-1 text-sm">{{ t(':language') }}</div>
          <select v-model="language" class="px-2 py-1.5 rounded bg-gray-800 border border-gray-700 w-40 text-sm">
            <option value="en">English</option>
            <option value="pt-BR">Português (BR)</option>
            <option value="ru">Русский</option>
            <option value="cmn-Hant">正體中文</option>
            <option value="ko">한국어</option>
          </select>
        </div>
        <div>
          <div class="mb-1 text-sm">{{ t(':font_size') }}</div>
          <div class="flex items-center gap-1.5">
            <input v-model.number="fontSize" class="rounded bg-gray-800 border border-gray-700 px-2 py-1 block w-20 font-poe text-center text-sm" />
            <span class="text-xs text-gray-400">px</span>
          </div>
        </div>
      </div>
      <div v-if="language === 'cmn-Hant'">
        <div class="mb-1 text-sm">{{ t('realm') }}</div>
        <div class="flex gap-x-4">
          <ui-radio v-model="realm" value="pc-ggg">{{ t('realm_intl') }}</ui-radio>
          <ui-radio v-model="realm" value="pc-garena">{{ t('Hotcool') }}</ui-radio>
        </div>
      </div>
      <ui-checkbox v-if="language !== 'en' && language !== 'pt-BR' && realm === 'pc-ggg'"
        v-model="useIntlSite" :disabled="forcedIntlSite"
        :class="{ 'text-gray-500': forcedIntlSite }">{{ t(':use_intl_site') }} <span class="bg-gray-200 text-gray-900 rounded px-1">www.pathofexile.com</span></ui-checkbox>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Arquivos do Jogo e Área de Transferência</h3>
        <p class="text-xs text-gray-400 mt-0.5">Caminhos opcionais caso o jogo não esteja instalado no local padrão.</p>
      </div>
      <ui-checkbox v-model="restoreClipboard">{{ t(':restore_clipboard') }}</ui-checkbox>
      <div>
        <div class="mb-1 text-sm">{{ t(':poe_log_file') }}</div>
        <input v-model.trim="clientLog"
          class="rounded bg-gray-800 border border-gray-700 px-2.5 py-1.5 block w-full font-sans text-xs" placeholder="...?/Grinding Gear Games/Path of Exile/logs/Client.txt">
      </div>
      <div>
        <div class="mb-1 text-sm">{{ t(':poe_cfg_file') }}</div>
        <input v-model.trim="gameConfig"
          class="rounded bg-gray-800 border border-gray-700 px-2.5 py-1.5 block w-full font-sans text-xs" placeholder="...?/My Games/Path of Exile/production_Config.ini">
      </div>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-3">
      <div>
        <h3 class="text-sm font-semibold text-gray-100">Overlay e Janela do Jogo</h3>
        <p class="text-xs text-gray-400 mt-0.5">Aparência do fundo ao abrir o overlay e título da janela monitorada.</p>
      </div>
      <div>
        <div class="mb-1 text-sm">{{ t(':overlay_bg') }}</div>
        <div class="flex gap-4 items-center">
          <input v-model="overlayBackground" class="rounded bg-gray-800 border border-gray-700 px-2 py-1 block w-48 font-poe text-center text-sm" />
          <ui-radio v-model="overlayBackground" value="rgba(255, 255, 255, 0)">{{ t(':overlay_bg_none') }}</ui-radio>
        </div>
      </div>
      <ui-checkbox v-if="overlayBackground !== 'rgba(255, 255, 255, 0)'"
        v-model="overlayBackgroundClose">{{ t(':overlay_bg_focus_game') }}</ui-checkbox>
      <ui-checkbox v-model="showAttachNotification">{{ t(':show_overlay_ready') }}</ui-checkbox>
      <div>
        <div class="flex items-center gap-2 mb-1 text-sm">
          <span>{{ t(':window_title') }}</span>
          <span class="text-xs bg-orange-500/20 text-orange-300 border border-orange-500/30 rounded px-1.5 py-0.5">{{ t('Restart required') }}</span>
        </div>
        <input v-model="windowTitle" class="rounded bg-gray-800 border border-gray-700 px-2.5 py-1.5 block w-full font-poe text-sm" />
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { useI18nNs } from '@/web/i18n'
import UiRadio from '@/web/ui/UiRadio.vue'
import UiCheckbox from '@/web/ui/UiCheckbox.vue'
import { configModelValue, configProp } from './utils'
import { AppConfig, switchGame } from '@/web/Config'

export default defineComponent({
  name: 'settings.general',
  components: { UiRadio, UiCheckbox },
  props: configProp(),
  setup (props) {
    const { t } = useI18nNs('settings')

    return {
      t,
      game: computed<typeof props.config.game>({
        get () { return props.config.game },
        set (value) {
          props.config.game = value
          switchGame(value)
          props.config.windowTitle = AppConfig().windowTitle
          props.config.leagueId = AppConfig().leagueId
        }
      }),
      fontSize: configModelValue(() => props.config, 'fontSize'),
      overlayBackgroundClose: configModelValue(() => props.config, 'overlayBackgroundClose'),
      overlayBackground: configModelValue(() => props.config, 'overlayBackground'),
      clientLog: configModelValue(() => props.config, 'clientLog'),
      gameConfig: configModelValue(() => props.config, 'gameConfig'),
      language: computed<typeof props.config.language>({
        get () { return props.config.language },
        set (value) {
          props.config.language = value
          AppConfig().language = value
          if (value !== 'cmn-Hant') {
            props.config.realm = 'pc-ggg'
          }
          props.config.useIntlSite = (props.config.realm === 'pc-ggg' && value === 'cmn-Hant')
        }
      }),
      realm: computed<typeof props.config.realm>({
        get () { return props.config.realm },
        set (value) {
          props.config.realm = value
          props.config.useIntlSite = (value === 'pc-ggg' && props.config.language === 'cmn-Hant')
        }
      }),
      useIntlSite: configModelValue(() => props.config, 'useIntlSite'),
      forcedIntlSite: computed(() => props.config.realm === 'pc-ggg' && props.config.language === 'cmn-Hant'),
      restoreClipboard: configModelValue(() => props.config, 'restoreClipboard'),
      showAttachNotification: configModelValue(() => props.config, 'showAttachNotification'),
      windowTitle: configModelValue(() => props.config, 'windowTitle')
    }
  }
})
</script>
