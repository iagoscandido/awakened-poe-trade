import { computed, readonly, shallowRef, type Ref } from 'vue'
import { AppConfig } from '@/web/Config'
import { Host } from '@/web/background/IPC'
import type { Widget, WidgetManager } from './interfaces'

type WidgetId = Widget['wmId']

/**
 * Owns overlay widget visibility, z-ordering, flags, creation/removal,
 * viewport dimensions, and `WidgetManager` contract for `OverlayWindow.vue`.
 * @param active - Whether the overlay currently has focus/interaction.
 * @param hideUI - Whether the overlay UI is hidden by user hotkey.
 * @returns Widget manager API plus derived visibility/topmost computeds.
 */
export function useWidgetManager (active: Ref<boolean>, hideUI: Ref<boolean>) {
  const widgets = computed<Widget[]>({
    get () {
      return AppConfig().widgets
    },
    set (value) {
      AppConfig().widgets = value
    }
  })

  const size = (() => {
    const viewport = shallowRef({
      width: window.innerWidth,
      height: window.innerHeight
    })
    window.addEventListener('resize', () => {
      viewport.value = {
        width: window.innerWidth,
        height: window.innerHeight
      }
    })
    return readonly(viewport)
  })()

  const topmostWidget = computed<Widget>(() => {
    // guaranteed to always exist because of the 'widget-menu'
    return AppConfig().widgets
      .filter(w => w.wmZorder !== 'exclusive' && w.wmZorder != null)
      .sort((a, b) => (b.wmZorder as number) - (a.wmZorder as number))[0]
  })

  const topmostOrExclusiveWidget = computed<Widget>(() => {
    const showExclusive = AppConfig().widgets
      .find(w => w.wmZorder === 'exclusive' && w.wmWants === 'show')

    return showExclusive || topmostWidget.value
  })

  function bringToTop (wmId: WidgetId): void {
    if (wmId === topmostWidget.value.wmId) return

    const widget = AppConfig().widgets.find(_ => _.wmId === wmId)!
    if (widget.wmZorder !== 'exclusive') {
      widget.wmZorder = (topmostWidget.value.wmZorder as number) + 1
    }
  }

  function hide (wmId: WidgetId): void {
    widgets.value.find(_ => _.wmId === wmId)!.wmWants = 'hide'
  }

  function show (wmId: WidgetId): void {
    bringToTop(wmId)
    const topmost = topmostOrExclusiveWidget.value
    if (topmost.wmZorder === 'exclusive') {
      hide(topmost.wmId)
    }
    widgets.value.find(_ => _.wmId === wmId)!.wmWants = 'show'
  }

  function remove (wmId: WidgetId): void {
    widgets.value = widgets.value.filter(_ => _.wmId !== wmId)
  }

  function setFlag (wmId: WidgetId, flag: Widget['wmFlags'][number], state: boolean): boolean {
    const widget = AppConfig().widgets.find(_ => _.wmId === wmId)!
    const hasFlag = widget.wmFlags.includes(flag)
    if (state === false && hasFlag === true) {
      widget.wmFlags = widget.wmFlags.filter(_ => _ !== flag)
      return true
    }
    if (state === true && hasFlag === false) {
      widget.wmFlags.push(flag)
      return true
    }
    return false
  }

  function create (wmType: Widget['wmType']): void {
    AppConfig().widgets.push({
      wmId: Math.max(0, ...AppConfig().widgets.map(_ => _.wmId)) + 1,
      wmType,
      wmTitle: '',
      wmWants: 'hide',
      wmZorder: null,
      wmFlags: ['uninitialized']
    })
  }

  const visibilityState = computed(() => {
    let showExclusive = AppConfig().widgets
      .find(w => w.wmZorder === 'exclusive' && w.wmWants === 'show')
    if (!active.value && showExclusive && showExclusive.wmFlags.includes('invisible-on-blur')) {
      showExclusive = undefined
    }

    return AppConfig().widgets.map(w => ({
      wmId: w.wmId,
      isVisible:
        hideUI.value ? (active.value && w.wmWants === 'show' && w.wmFlags.includes('ignore-ui-visibility'))
          : !active.value && w.wmFlags.includes('invisible-on-blur') ? false
              : showExclusive ? w === showExclusive
                : w.wmWants === 'show'
    }))
  })

  function isVisible (wmId: Widget['wmId']): boolean {
    return visibilityState.value
      .find(_ => _.wmId === wmId)!
      .isVisible
  }

  const poePanelWidth = computed(() => {
    if (!Host.isElectron) return 0
    // sidebar is 986px at Wx1600H
    const ratio = 986 / 1600
    return size.value.height * ratio
  })

  const widgetManager: WidgetManager = {
    poePanelWidth,
    size,
    active,
    widgets: computed(() => AppConfig().widgets),
    show,
    hide,
    remove,
    bringToTop,
    create,
    setFlag
  }

  return {
    widgetManager,
    widgets,
    poePanelWidth,
    topmostOrExclusiveWidget,
    hide,
    isVisible
  }
}
