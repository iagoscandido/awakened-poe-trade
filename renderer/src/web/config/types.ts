import type { GameVersion } from '@ipc/types'
import type * as widget from '../overlay/widgets'

/**
 * Full renderer-side application configuration persisted per game profile.
 */
export interface Config {
  configVersion: number
  game: GameVersion
  gameLeagues: Record<GameVersion, string | undefined>
  leagueId?: string
  overlayKey: string
  overlayBackground: string
  overlayBackgroundClose: boolean
  restoreClipboard: boolean
  commands: Array<{
    text: string
    hotkey: string | null
    send: boolean
  }>
  clientLog: string | null
  gameConfig: string | null
  windowTitle: string
  logKeys: boolean
  accountName: string
  stashScroll: boolean
  language: 'en' | 'ru' | 'cmn-Hant' | 'ko' | 'pt-BR'
  realm: 'pc-ggg' | 'pc-garena'
  useIntlSite: boolean
  widgets: widget.Widget[]
  fontSize: number
  showAttachNotification: boolean
}
