import { computed, reactive, shallowRef } from 'vue'
import type { GameVersion } from '@ipc/types'
import { AppConfig, pushHostConfig, saveConfig, switchGame, updateConfig, type Config } from '@/web/Config'
import type { WidgetManager } from '@/web/overlay/interfaces'

/**
 * Manages the isolated draft clone, dirty tracking, save/cancel actions, and game switching
 * inside `SettingsWindow.vue`.
 * @param wm - Active overlay widget manager.
 * @param settingsWmId - Widget ID of the settings overlay.
 * @returns Reactive draft state and lifecycle/action handlers.
 */
export function useSettingsDraft (wm: WidgetManager, settingsWmId: number) {
  const configClone = shallowRef<Config | null>(null)
  const initialSnapshot = shallowRef('')

  const hasUnsavedChanges = computed(() => {
    if (!configClone.value || !initialSnapshot.value) return false
    return JSON.stringify(configClone.value) !== initialSnapshot.value
  })

  function openDraft (): void {
    const snapshot = JSON.stringify(AppConfig())
    initialSnapshot.value = snapshot
    configClone.value = reactive(JSON.parse(snapshot))
  }

  function clearDraft (): void {
    configClone.value = null
    initialSnapshot.value = ''
  }

  function save (): void {
    updateConfig(configClone.value!)
    saveConfig()
    pushHostConfig()
    wm.hide(settingsWmId)
  }

  function cancel (): void {
    wm.hide(settingsWmId)
  }

  function selectGame (game: GameVersion): void {
    if (!configClone.value || configClone.value.game === game) return
    configClone.value.game = game
    switchGame(game)
    configClone.value.windowTitle = AppConfig().windowTitle
    configClone.value.leagueId = AppConfig().leagueId
  }

  return {
    configClone,
    hasUnsavedChanges,
    openDraft,
    clearDraft,
    save,
    cancel,
    selectGame
  }
}
