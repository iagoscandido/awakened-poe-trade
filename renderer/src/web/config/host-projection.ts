import type { HostConfig, ShortcutAction } from '@ipc/types'
import type * as widget from '../overlay/widgets'
import type { StashSearchWidget } from '../stash-search/widget'
import type { ItemCheckWidget } from '../item-check/widget'
import type { ItemSearchWidget } from '../item-search/widget'
import type { Config } from './types'

/**
 * Appends global shortcut bindings contributed by the `price-check` widget.
 * @param actions - Mutable list of shortcut actions to append to.
 * @param priceCheck - Price-check widget configuration.
 */
function appendPriceCheckShortcuts (actions: ShortcutAction[], priceCheck: widget.PriceCheckWidget): void {
  if (priceCheck.hotkey) {
    actions.push({
      shortcut: `${priceCheck.hotkeyHold} + ${priceCheck.hotkey}`,
      action: { type: 'copy-item', target: 'price-check', focusOverlay: false },
      keepModKeys: true
    })
  }
  if (priceCheck.hotkeyLocked) {
    actions.push({
      shortcut: priceCheck.hotkeyLocked,
      action: { type: 'copy-item', target: 'price-check', focusOverlay: true }
    })
  }
}

/**
 * Appends global shortcut bindings contributed by the `item-check` widget.
 * @param actions - Mutable list of shortcut actions to append to.
 * @param itemCheck - Item-check widget configuration.
 */
function appendItemCheckShortcuts (actions: ShortcutAction[], itemCheck: ItemCheckWidget): void {
  if (itemCheck.wikiKey) {
    actions.push({
      shortcut: itemCheck.wikiKey,
      action: { type: 'copy-item', target: 'open-wiki' }
    })
  }
  if (itemCheck.craftOfExileKey) {
    actions.push({
      shortcut: itemCheck.craftOfExileKey,
      action: { type: 'copy-item', target: 'open-craft-of-exile' }
    })
  }
  if (itemCheck.poedbKey) {
    actions.push({
      shortcut: itemCheck.poedbKey,
      action: { type: 'copy-item', target: 'open-poedb' }
    })
  }
  if (itemCheck.stashSearchKey) {
    actions.push({
      shortcut: itemCheck.stashSearchKey,
      action: { type: 'copy-item', target: 'search-similar' }
    })
  }
  if (itemCheck.hotkey) {
    actions.push({
      shortcut: itemCheck.hotkey,
      action: { type: 'copy-item', target: 'item-check', focusOverlay: true }
    })
  }
}

/**
 * Appends shortcut bindings from repeatable/multi-instance widgets.
 * @param actions - Mutable list of shortcut actions to append to.
 * @param widgets - Configured widget list.
 */
function appendDynamicWidgetShortcuts (actions: ShortcutAction[], widgets: widget.Widget[]): void {
  for (const entry of widgets) {
    if (entry.wmType === 'stash-search') {
      const stashSearch = entry as StashSearchWidget
      if (!stashSearch.enableHotkeys) continue

      for (const item of stashSearch.entries) {
        if (item.hotkey) {
          actions.push({
            shortcut: item.hotkey,
            action: { type: 'stash-search', text: item.text }
          })
        }
      }
    } else if (entry.wmType === 'timer') {
      const stopwatch = entry as widget.StopwatchWidget
      if (stopwatch.toggleKey) {
        actions.push({
          shortcut: stopwatch.toggleKey,
          keepModKeys: true,
          action: {
            type: 'trigger-event',
            target: `stopwatch-start-stop:${entry.wmId}`
          }
        })
      }
      if (stopwatch.resetKey) {
        actions.push({
          shortcut: stopwatch.resetKey,
          keepModKeys: true,
          action: {
            type: 'trigger-event',
            target: `stopwatch-reset:${entry.wmId}`
          }
        })
      }
    } else if (entry.wmType === 'item-search') {
      const itemSearch = entry as ItemSearchWidget
      if (itemSearch.ocrGemsKey) {
        actions.push({
          shortcut: itemSearch.ocrGemsKey,
          keepModKeys: true,
          action: { type: 'ocr-text', target: 'heist-gems' }
        })
      }
    }
  }
}

/**
 * Projects the renderer configuration down to the `HostConfig` slice consumed by `main/`.
 * @param config - Active renderer configuration object.
 * @returns Host configuration payload with flattened global shortcuts.
 */
export function getConfigForHost (config: Config): HostConfig {
  const actions: ShortcutAction[] = []

  const priceCheck = config.widgets.find(w => w.wmType === 'price-check') as widget.PriceCheckWidget
  appendPriceCheckShortcuts(actions, priceCheck)

  actions.push({
    shortcut: config.overlayKey,
    action: { type: 'toggle-overlay' },
    keepModKeys: true
  })

  const itemCheck = config.widgets.find(w => w.wmType === 'item-check') as ItemCheckWidget
  appendItemCheckShortcuts(actions, itemCheck)

  const delveGrid = config.widgets.find(w => w.wmType === 'delve-grid') as widget.DelveGridWidget
  if (delveGrid.toggleKey) {
    actions.push({
      shortcut: delveGrid.toggleKey,
      action: { type: 'trigger-event', target: 'delve-grid' },
      keepModKeys: true
    })
  }

  for (const command of config.commands) {
    if (command.hotkey) {
      actions.push({
        shortcut: command.hotkey,
        action: { type: 'paste-in-chat', text: command.text, send: command.send }
      })
    }
  }

  appendDynamicWidgetShortcuts(actions, config.widgets)

  return {
    game: config.game,
    shortcuts: actions,
    restoreClipboard: config.restoreClipboard,
    clientLog: config.clientLog,
    gameConfig: config.gameConfig,
    stashScroll: config.stashScroll,
    overlayKey: config.overlayKey,
    logKeys: config.logKeys,
    windowTitle: config.windowTitle,
    language: config.language
  }
}
