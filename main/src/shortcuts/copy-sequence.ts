import { uIOhook, UiohookKey } from 'uiohook-napi'
import { mergeTwoHotkeys } from '../../../ipc/KeyToCode'
import type { UiohookKeyT } from './keymap'

/**
 * Synthesizes the OS key sequence required to copy hovered item text in Path of Exile.
 * @param pressedModKeys - Modifier keys already held by the triggering hotkey.
 * @param showModsKey - Configured advanced-description modifier key (overridden to `'Ctrl'` on 3.29+).
 */
export function pressKeysToCopyItemText (pressedModKeys: string[] = [], showModsKey: string): void {
  // 3.29: Copying an item's text now always copies the advanced description format.
  showModsKey = 'Ctrl'

  let keys = mergeTwoHotkeys('Ctrl + C', showModsKey).split(' + ')
  keys = keys.filter(key => key !== 'C')
  if (process.platform !== 'darwin') {
    // On non-Mac platforms, don't toggle keys that are already being pressed.
    keys = keys.filter(key => !pressedModKeys.includes(key))
  }

  for (const key of keys) {
    uIOhook.keyToggle(UiohookKey[key as UiohookKeyT], 'down')
  }

  // finally press `C` to copy text
  uIOhook.keyTap(UiohookKey.C)

  keys.reverse()
  for (const key of keys) {
    uIOhook.keyToggle(UiohookKey[key as UiohookKeyT], 'up')
  }
}
