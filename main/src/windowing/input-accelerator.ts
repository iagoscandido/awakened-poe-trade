/**
 * Normalizes an Electron `before-input-event` key input into the app's shortcut string format.
 * @param input - Electron keyboard input descriptor.
 * @returns Normalized shortcut string (e.g. `'Ctrl + W'`, `'Shift + Space'`).
 */
export function normalizeElectronInputToShortcut (input: Electron.Input): string {
  let { code, control: ctrlKey, shift: shiftKey, alt: altKey } = input

  if (code.startsWith('Key')) {
    code = code.slice('Key'.length)
  } else if (code.startsWith('Digit')) {
    code = code.slice('Digit'.length)
  }

  if (shiftKey && altKey) code = `Shift + Alt + ${code}`
  else if (ctrlKey && shiftKey) code = `Ctrl + Shift + ${code}`
  else if (ctrlKey && altKey) code = `Ctrl + Alt + ${code}`
  else if (altKey) code = `Alt + ${code}`
  else if (ctrlKey) code = `Ctrl + ${code}`
  else if (shiftKey) code = `Shift + ${code}`

  return code
}
