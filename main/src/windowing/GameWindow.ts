import type { BrowserWindow } from 'electron'
import { EventEmitter } from 'events'
import { OverlayController, AttachEvent } from 'electron-overlay-window'
import type { GameVersion } from '../../../ipc/types'

/**
 * Infers the Path of Exile game version from a window title string.
 * @param title - OS window title to inspect.
 * @returns `'poe2'` when the title references Path of Exile 2, otherwise `'poe1'`.
 */
export function detectGameFromTitle (title: string): GameVersion {
  return /path of exile 2/i.test(title) ? 'poe2' : 'poe1'
}

export interface GameWindow {
  on: (event: 'active-change', listener: (isActive: boolean) => void) => this
}
export class GameWindow extends EventEmitter {
  private _isActive = false
  private _isTracking = false
  private _activeGame: GameVersion = 'poe1'

  get bounds () { return OverlayController.targetBounds }

  get isActive () { return this._isActive }

  get activeGame (): GameVersion { return this._activeGame }

  set isActive (active: boolean) {
    if (this.isActive !== active) {
      this._isActive = active
      this.emit('active-change', this._isActive)
    }
  }

  get uiSidebarWidth () {
    // sidebar is 370px at 800x600
    const ratio = 370 / 600
    return Math.round(this.bounds.height * ratio)
  }

  constructor () {
    super()
  }

  attach (window: BrowserWindow | undefined, title: string, game: GameVersion = 'poe1') {
    const resolvedTitle = (title === 'Path of Exile' && game === 'poe2')
      ? 'Path of Exile 2'
      : title
    this._activeGame = detectGameFromTitle(resolvedTitle)
    if (!this._isTracking) {
      OverlayController.events.on('focus', () => { this.isActive = true })
      OverlayController.events.on('blur', () => { this.isActive = false })
      OverlayController.attachByTitle(window, resolvedTitle, { hasTitleBarOnMac: true })
      this._isTracking = true
    }
  }

  onAttach (cb: (hasAccess: boolean | undefined) => void) {
    OverlayController.events.on('attach', (e: AttachEvent) => {
      cb(e.hasAccess)
    })
  }

  screenshot () {
    return OverlayController.screenshot()
  }
}
