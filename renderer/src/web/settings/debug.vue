<template>
  <div class="layout-column">
    <div class="flex items-center justify-between gap-2 p-2 shadow">
      <ui-checkbox v-model="logKeys">{{ t('settings.debug_hotkeys') }}</ui-checkbox>
      <div class="flex items-center gap-2">
        <span v-if="copyStatus" role="status" aria-live="polite">{{ copyStatus }}</span>
        <button
          type="button"
          class="rounded bg-gray-700 px-3 py-1 hover:bg-gray-600"
          @click="copyLogs"
        >{{ t('settings.debug_copy_logs') }}</button>
      </div>
    </div>
    <pre class="p-2 overflow-y-auto flex-1 text-gray-200" style="white-space: pre-wrap; overflow-wrap: anywhere;"><span
      v-for="line in logLines"
      :key="line.index"
      class="block"
    ><template v-if="line.level"><span>{{ line.timestamp }}</span><span class="font-semibold" :class="{
      'text-sky-300': line.level === 'info',
      'text-amber-300': line.level === 'warn',
      'text-red-300': line.level === 'error'
    }">{{ line.level }}</span><span>{{ line.message }}</span></template><template v-else>{{ line.text }}</template></span></pre>
  </div>
</template>

<script lang="ts">
import { computed, defineComponent, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import UiCheckbox from '@/web/ui/UiCheckbox.vue'
import { configProp, configModelValue } from './utils'
import { Host } from '@/web/background/IPC'

export default defineComponent({
  name: 'settings.debug',
  components: { UiCheckbox },
  props: configProp(),
  setup (props) {
    const { t } = useI18n()
    const copyStatus = shallowRef('')
    const logLines = computed(() => Host.logs.value.split('\n').map((text, index) => {
      const match = text.match(/^(\[[^\]]+\]\s+)(info|warn|error)(.*)$/)
      return {
        index,
        text,
        timestamp: match?.[1],
        level: match?.[2],
        message: match?.[3]
      }
    }))

    async function copyLogs () {
      try {
        await navigator.clipboard.writeText(Host.logs.value)
        copyStatus.value = t('settings.debug_copy_success')
      } catch (error) {
        console.error('[Settings Debug] Failed to copy logs', error)
        copyStatus.value = t('settings.debug_copy_failed')
      }
    }

    return {
      t,
      copyStatus,
      copyLogs,
      logLines,
      logKeys: configModelValue(() => props.config, 'logKeys')
    }
  }
})
</script>
