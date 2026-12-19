import { UiohookKey } from 'uiohook-napi'
import { KeyToElectron } from '../../../ipc/KeyToCode'

export type UiohookKeyT = keyof typeof UiohookKey
export const UiohookToName = Object.fromEntries(Object.entries(UiohookKey).map(([k, v]) => ([v, k])))

/**
 * Formats a `uiohook-napi` key event into the normalized shortcut string format.
 * @param e - Keyboard event payload containing keycode and modifier flags.
 * @returns Normalized shortcut string or `'not_supported_key'`.
 */
export function eventToString (e: { keycode: number, ctrlKey: boolean, altKey: boolean, shiftKey: boolean }): string {
  const { ctrlKey, shiftKey, altKey } = e

  let code = UiohookToName[e.keycode]
  if (!code) return 'not_supported_key'

  if (code === 'Shift' || code === 'Alt' || code === 'Ctrl') return code

  if (ctrlKey && shiftKey && altKey) code = `Ctrl + Shift + Alt + ${code}`
  else if (shiftKey && altKey) code = `Shift + Alt + ${code}`
  else if (ctrlKey && shiftKey) code = `Ctrl + Shift + ${code}`
  else if (ctrlKey && altKey) code = `Ctrl + Alt + ${code}`
  else if (altKey) code = `Alt + ${code}`
  else if (ctrlKey) code = `Ctrl + ${code}`
  else if (shiftKey) code = `Shift + ${code}`

  return code
}

/**
 * Converts an internal shortcut string (`'Ctrl + Alt + D'`) to Electron's accelerator syntax.
 * @param shortcut - Normalized shortcut string separated by `' + '`.
 * @returns Electron `globalShortcut` accelerator string.
 */
export function shortcutToElectron (shortcut: string): string {
  return shortcut
    .split(' + ')
    .map(k => KeyToElectron[k as keyof typeof KeyToElectron])
    .join('+')
}
