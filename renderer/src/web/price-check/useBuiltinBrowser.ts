import { computed, nextTick, provide, shallowRef, watch } from 'vue'
import type { PriceCheckWidget, WidgetManager } from '../overlay/interfaces'

/**
 * Manages the embedded `<webview>` browser state, blur flags, and URL navigation
 * for `PriceCheckWindow.vue`.
 * @param wm - Active overlay widget manager.
 * @param config - Price-check widget configuration object.
 * @returns Reactive browser state, element ref, and open/close handlers.
 */
export function useBuiltinBrowser (wm: WidgetManager, config: PriceCheckWidget) {
  const isBrowserShown = computed(() => config.wmFlags.includes('has-browser'))
  const iframeEl = shallowRef<HTMLIFrameElement | null>(null)

  watch(isBrowserShown, (isShown) => {
    if (isShown) {
      wm.setFlag(config.wmId, 'hide-on-blur', false)
      wm.setFlag(config.wmId, 'invisible-on-blur', true)
    } else {
      wm.setFlag(config.wmId, 'invisible-on-blur', false)
      wm.setFlag(config.wmId, 'hide-on-blur', true)
    }
  })

  function showBrowser (url: string): void {
    wm.setFlag(config.wmId, 'has-browser', true)
    nextTick(() => {
      iframeEl.value!.src = url
    })
  }

  function closeBrowser (): void {
    wm.setFlag(config.wmId, 'has-browser', false)
  }

  provide<(url: string) => void>('builtin-browser', showBrowser)

  return { isBrowserShown, iframeEl, showBrowser, closeBrowser }
}
