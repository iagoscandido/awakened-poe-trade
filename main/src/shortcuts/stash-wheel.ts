import type { UiohookWheelEvent } from 'uiohook-napi'
import type { GameWindow } from '../windowing/GameWindow'

/**
 * Checks whether a mouse wheel event falls inside the in-game stash tab area.
 * @param mouse - Wheel event coordinates.
 * @param poeWindow - Tracked Path of Exile window bounds.
 * @returns `true` if the cursor is over the stash region.
 */
export function isStashArea (mouse: UiohookWheelEvent, poeWindow: GameWindow): boolean {
  if (!poeWindow.bounds ||
      mouse.x > (poeWindow.bounds.x + poeWindow.uiSidebarWidth)) return false

  return (mouse.y > (poeWindow.bounds.y + poeWindow.bounds.height * 154 / 1600) &&
          mouse.y < (poeWindow.bounds.y + poeWindow.bounds.height * 1192 / 1600))
}
