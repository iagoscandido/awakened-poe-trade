<template>
  <div class="max-w-2xl p-4 space-y-4">
    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 flex flex-col items-center text-center">
      <img class="w-12 h-12 mb-2" src="/images/TransferOrb.png">
      <p class="text-base font-semibold text-gray-100">Awakened PoE Trade</p>
      <p class="text-xs text-gray-400 mt-0.5">{{ t('app.version', [version]) }}</p>
      <div class="flex gap-4 mt-3 text-xs">
        <a class="text-blue-400 hover:text-blue-300 border-b border-blue-400/40" href="https://github.com/iagoscandido/awakened-poe-trade/releases" target="_blank">{{ t('app.release_notes') }}</a>
        <a class="text-blue-400 hover:text-blue-300 border-b border-blue-400/40" href="https://github.com/iagoscandido/awakened-poe-trade/issues" target="_blank">{{ t('app.report_bug') }}</a>
      </div>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-2">
      <div class="text-sm font-semibold text-gray-100">Iago da Silva Candido</div>
      <div class="flex flex-col gap-1.5 text-xs text-gray-300">
        <a class="inline-flex items-center gap-2 hover:text-white" href="https://github.com/iagoscandido" target="_blank">
          <i class="fab fa-github w-4 text-center text-gray-400" />
          <span>github.com/iagoscandido</span>
        </a>
        <a class="inline-flex items-center gap-2 hover:text-white" href="https://www.linkedin.com/in/iago-da-silva-candido/" target="_blank">
          <i class="fab fa-linkedin w-4 text-center text-blue-400" />
          <span>linkedin.com/in/iago-da-silva-candido</span>
        </a>
        <a class="inline-flex items-center gap-2 hover:text-white" href="mailto:iago.scandido3@gmail.com">
          <i class="fas fa-envelope w-4 text-center text-gray-400" />
          <span class="select-all">iago.scandido3@gmail.com</span>
        </a>
      </div>
    </section>

    <section class="bg-gray-900 border border-gray-700 rounded-lg p-4 space-y-1.5">
      <p class="text-sm text-gray-100">{{ info.str1 }}</p>
      <p class="text-xs text-gray-400">{{ info.str2 }}</p>
      <button v-if="info.action" @click="info.action"
        class="btn mt-2">{{ info.actionText }}</button>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Host } from '@/web/background/IPC'
import { DateTime } from 'luxon'

function checkForUpdates () {
  Host.sendEvent({
    name: 'CLIENT->MAIN::user-action',
    payload: { action: 'check-for-update' }
  })
}

function openDownloadPage () {
  window.open('https://snosme.github.io/awakened-poe-trade/download')
}

function quitAndInstall () {
  Host.sendEvent({
    name: 'CLIENT->MAIN::user-action',
    payload: { action: 'update-and-restart' }
  })
}

function fmtTime (millis: number) {
  return DateTime.fromMillis(millis).toRelative({ style: 'long' }) ?? 'n/a'
}

export default defineComponent({
  name: 'settings.about',
  inheritAttrs: false,
  setup () {
    const { t } = useI18n()

    const info = computed(() => {
      const rawInfo = Host.updateInfo.value
      switch (rawInfo.state) {
        case 'initial':
          return { str1: t('updates.maybe_outdated'), str2: t('updates.never_checked'), action: checkForUpdates, actionText: t('updates.check_now') }
        case 'checking-for-update':
          return { str1: t('updates.checking'), str2: t('please_wait') }
        case 'update-not-available':
          return { str1: t('updates.latest'), str2: t('updates.last_checked', [fmtTime(rawInfo.checkedAt)]), action: checkForUpdates, actionText: t('updates.check_now') }
        case 'error':
          return { str1: t('updates.maybe_outdated'), str2: t('updates.error'), action: openDownloadPage, actionText: t('updates.downloads_page') }
        case 'update-downloaded':
          return { str1: t('updates.available', [rawInfo.version]), str2: t('updates.installed_on_exit'), action: quitAndInstall, actionText: t('updates.install_now') }
        case 'update-available':
          return (rawInfo.noDownloadReason)
            ? { str1: t('updates.available', [rawInfo.version]), str2: (rawInfo.noDownloadReason === 'not-supported') ? t('updates.download_manually') : t('updates.download_disabled'), action: openDownloadPage, actionText: t('updates.downloads_page') }
            : { str1: t('updates.available', [rawInfo.version]), str2: t('updates.downloading') }
      }
    })

    return {
      t,
      info,
      version: Host.version
    }
  }
})
</script>
