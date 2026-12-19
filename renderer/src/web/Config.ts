import { reactive as deepReactive, shallowRef, toRaw } from 'vue'
import isDeepEqual from 'fast-deep-equal'
import { Host } from '@/web/background/IPC'
import type { GameVersion } from '@ipc/types'
import type * as widget from './overlay/widgets'
import type { Config } from './config/types'
import { defaultConfig } from './config/defaults'
import { upgradeConfig } from './config/migrations'
import { getConfigForHost } from './config/host-projection'

export type { Config } from './config/types'
export { defaultConfig } from './config/defaults'

const _config = shallowRef<Config | null>(null)
let _lastSavedConfig: Config | null = null

export function AppConfig (): Config
export function AppConfig<T extends widget.Widget> (type: string): T | undefined
export function AppConfig (type?: string) {
  if (!type) {
    return _config.value!
  } else {
    return _config.value!.widgets.find(w => w.wmType === type)
  }
}

export function updateConfig (updates: Config) {
  _config.value = deepReactive(JSON.parse(JSON.stringify(updates)))
  document.documentElement.style.fontSize = `${_config.value!.fontSize}px`
}

export function saveConfig (opts?: { isTemporary: boolean }) {
  const rawConfig = toRaw(_config.value!)
  if (rawConfig.widgets.some(w => w.wmZorder === 'exclusive' && w.wmWants === 'show')) {
    return
  }

  if (!isDeepEqual(rawConfig, _lastSavedConfig)) {
    _lastSavedConfig = JSON.parse(JSON.stringify(rawConfig))
    Host.sendEvent({
      name: 'CLIENT->MAIN::save-config',
      payload: {
        contents: JSON.stringify(AppConfig()),
        isTemporary: opts?.isTemporary ?? false
      }
    })
  }
}

export function pushHostConfig () {
  Host.sendEvent({
    name: 'CLIENT->MAIN::update-host-config',
    payload: getConfigForHost(AppConfig())
  })
}

/**
 * Switches the active Path of Exile game version, preserving per-game league
 * selection and updating default window titles when not customized.
 * @param game - Target game version (`'poe1'` or `'poe2'`).
 */
export function switchGame (game: GameVersion) {
  const cfg = AppConfig()
  if (cfg.game === game) return

  cfg.gameLeagues[cfg.game] = cfg.leagueId
  cfg.game = game
  cfg.leagueId = cfg.gameLeagues[game]

  if (game === 'poe2' && cfg.windowTitle === 'Path of Exile') {
    cfg.windowTitle = 'Path of Exile 2'
  } else if (game === 'poe1' && cfg.windowTitle === 'Path of Exile 2') {
    cfg.windowTitle = 'Path of Exile'
  }

  pushHostConfig()
}

export async function initConfig () {
  Host.onEvent('MAIN->CLIENT::config-changed', (e) => {
    _lastSavedConfig = JSON.parse(e.contents) // should be a deep copy
    updateConfig(JSON.parse(e.contents))
  })
  Host.onEvent('MAIN->CLIENT::game-detected', (e) => {
    if (_config.value && _config.value.game !== e.game) {
      switchGame(e.game)
    }
  })

  const contents = await Host.getConfig()
  if (!contents) {
    updateConfig(defaultConfig())
    return
  }

  let config: Config
  try {
    config = JSON.parse(contents)
  } catch {
    updateConfig(defaultConfig())
    saveConfig({ isTemporary: true })
    return
  }

  updateConfig(upgradeConfig(config, () => defaultConfig().widgets))
}

export function poeWebApi () {
  const { language, useIntlSite } = AppConfig()
  if (useIntlSite) {
    return 'www.pathofexile.com'
  }
  switch (language) {
    case 'en':
    case 'pt-BR': return 'www.pathofexile.com'
    case 'ru': return 'ru.pathofexile.com'
    case 'cmn-Hant': return 'pathofexile.tw'
    case 'ko': return 'poe.kakaogames.com'
  }
}
