import type * as widget from '../overlay/widgets'
import type { StashSearchWidget } from '../stash-search/widget'
import type { ItemCheckWidget } from '../item-check/widget'
import type { ItemSearchWidget } from '../item-search/widget'
import type { Config } from './types'

/* eslint-disable @typescript-eslint/no-explicit-any */
type MutableConfig = Omit<Config, 'widgets'> & { widgets: Array<Record<string, any>> }

function findDefaultWidget (getDefaultWidgets: () => widget.Widget[], wmType: string): widget.Widget {
  return getDefaultWidgets().find(w => w.wmType === wmType)!
}

function nextWidgetId (widgets: Array<Record<string, any>>): number {
  return Math.max(0, ...widgets.map(_ => _.wmId)) + 1
}

function migrateToV10 (config: MutableConfig, getDefaultWidgets: () => widget.Widget[]): void {
  if (config.configVersion < 3) {
    config.widgets.push({
      ...findDefaultWidget(getDefaultWidgets, 'image-strip'),
      wmId: nextWidgetId(config.widgets),
      wmZorder: null
    })

    config.widgets.push({
      ...findDefaultWidget(getDefaultWidgets, 'delve-grid'),
      wmId: nextWidgetId(config.widgets),
      wmZorder: null
    })

    config.widgets.find(w => w.wmType === 'menu')!
      .alwaysShow = false

    config.configVersion = 3
  }

  if (config.configVersion < 4) {
    config.widgets.find(w => w.wmType === 'price-check')!
      .chaosPriceThreshold = 0.05

    const mapCheck = config.widgets.find(w => w.wmType === 'map-check')!
    ;(mapCheck as any).selectedStats.forEach((e: any) => {
      e.matcher = e.matchRef
      e.matchRef = undefined
    })

    const widgets = config.widgets.filter(w => w.wmType === 'image-strip')!
    widgets.forEach((imgStrip: any) => {
      imgStrip.images.forEach((e: any, idx: number) => {
        e.id = idx
      })
    })

    config.configVersion = 4
  }

  if (config.configVersion < 5) {
    config.commands.forEach(cmd => {
      cmd.send = true
    })

    config.configVersion = 5
  }

  if (config.configVersion < 6) {
    config.widgets.find(w => w.wmType === 'price-check')!
      .showRateLimitState = ((config as any).logLevel === 'debug')
    config.widgets.find(w => w.wmType === 'price-check')!
      .apiLatencySeconds = 2

    config.configVersion = 6
  }

  if (config.configVersion < 7) {
    const mapCheck = config.widgets.find(w => w.wmType === 'map-check')!
    mapCheck.wmType = 'item-check'
    mapCheck.maps = { selectedStats: mapCheck.selectedStats }
    mapCheck.selectedStats = undefined

    ;(config as any).itemCheckKey = (config as any).mapCheckKey || null
    ;(config as any).mapCheckKey = undefined

    config.configVersion = 7
  }

  if (config.configVersion < 8) {
    const itemCheck = config.widgets.find(w => w.wmType === 'item-check')!
    ;(itemCheck as ItemCheckWidget).maps.showNewStats = false
    itemCheck.maps.selectedStats = (itemCheck as ItemCheckWidget).maps.selectedStats.map(entry => ({
      matcher: entry.matcher,
      decision:
        (entry as any).valueDanger ? 'danger'
          : (entry as any).valueWarning ? 'warning'
              : (entry as any).valueDesirable ? 'desirable'
                  : 'seen'
    }))

    config.configVersion = 8
  }

  if (config.configVersion < 9) {
    const priceCheck = config.widgets.find(w => w.wmType === 'price-check')!
    priceCheck.collapseListings = 'api'
    priceCheck.smartInitialSearch = true
    priceCheck.lockedInitialSearch = true
    priceCheck.activateStockFilter = false

    config.configVersion = 9
  }

  if (config.configVersion < 10) {
    config.widgets.push({
      ...findDefaultWidget(getDefaultWidgets, 'settings'),
      wmId: nextWidgetId(config.widgets)
    })

    const priceCheck = config.widgets.find(w => w.wmType === 'price-check')!
    priceCheck.hotkey = (config as any).priceCheckKey
    priceCheck.hotkeyHold = (config as any).priceCheckKeyHold
    priceCheck.hotkeyLocked = (config as any).priceCheckLocked
    priceCheck.showSeller = (config as any).showSeller
    priceCheck.searchStatRange = (config as any).searchStatRange
    priceCheck.showCursor = (config as any).priceCheckShowCursor

    if (priceCheck.chaosPriceThreshold === 0.05) {
      priceCheck.chaosPriceThreshold = 0
    }

    config.configVersion = 10
  }
}

function migrateToV16 (config: MutableConfig, getDefaultWidgets: () => widget.Widget[]): void {
  if (config.configVersion < 11) {
    config.widgets.find(w => w.wmType === 'price-check')!
      .requestPricePrediction = false

    config.configVersion = 11
  }

  if (config.configVersion < 12) {
    const afterSettings = config.widgets.findIndex(w => w.wmType === 'settings')
    config.widgets.splice(afterSettings + 1, 0, {
      ...findDefaultWidget(getDefaultWidgets, 'item-search'),
      wmWants: 'show',
      wmId: nextWidgetId(config.widgets)
    })

    config.realm = 'pc-ggg'
    if (config.language === 'zh_TW' as string) {
      config.language = 'cmn-Hant'
    }

    config.configVersion = 12
  }

  if (config.configVersion < 13) {
    config.showAttachNotification = true

    config.configVersion = 13
  }

  if (config.configVersion < 14) {
    const imgWidgets = config.widgets.filter(w => w.wmType === 'image-strip') as widget.ImageStripWidget[]
    imgWidgets.forEach((imgStrip) => {
      imgStrip.images.forEach((e) => {
        e.url = e.url.startsWith('app-file://')
          ? e.url.slice('app-file://'.length)
          : e.url
      })
    })

    const itemCheck = config.widgets.find(w => w.wmType === 'item-check') as ItemCheckWidget
    itemCheck.wikiKey = (config as any).wikiKey
    itemCheck.poedbKey = null
    itemCheck.craftOfExileKey = (config as any).craftOfExileKey
    itemCheck.stashSearchKey = null

    config.configVersion = 14
  }

  if (config.configVersion < 15) {
    const priceCheck = config.widgets.find(w => w.wmType === 'price-check') as widget.PriceCheckWidget
    priceCheck.builtinBrowser = false

    const itemSearch = config.widgets.find(w => w.wmType === 'item-search') as ItemSearchWidget
    itemSearch.ocrGemsKey = null

    const itemCheck = config.widgets.find(w => w.wmType === 'item-check') as ItemCheckWidget
    itemCheck.maps.profile = 1
    for (const stat of itemCheck.maps.selectedStats) {
      const p1decision =
        (stat.decision === 'danger') ? 'd'
          : (stat.decision === 'warning') ? 'w'
              : (stat.decision === 'desirable') ? 'g' : 's'

      stat.decision = `${p1decision}--`
    }

    config.configVersion = 15
  }

  if (config.configVersion < 16) {
    const delve = config.widgets.find(w => w.wmType === 'delve-grid') as widget.DelveGridWidget
    delve.toggleKey = (config as any).delveGridKey

    const itemCheck = config.widgets.find(w => w.wmType === 'item-check') as ItemCheckWidget
    itemCheck.hotkey = (config as any).itemCheckKey

    if (itemCheck.maps.profile === undefined) {
      itemCheck.maps.profile = 1
      itemCheck.maps.selectedStats = []
    }

    config.configVersion = 16
  }
}

function backfillMissingFields (config: MutableConfig): void {
  if (config.logKeys === undefined) {
    config.logKeys = false
  }

  const priceCheck = config.widgets.find(w => w.wmType === 'price-check') as widget.PriceCheckWidget
  if (priceCheck.merchantOnly === undefined) {
    priceCheck.merchantOnly = true
  }
  if (priceCheck.defaultCurrency === undefined) {
    priceCheck.defaultCurrency = null
  }

  for (const entry of config.widgets) {
    if (entry.wmType === 'stash-search') {
      (entry as StashSearchWidget).enableHotkeys ??= true
    }
  }
}

function migrateToV19 (config: MutableConfig): void {
  if (config.configVersion < 17) {
    for (const entry of config.widgets) {
      for (let i = 0; i < entry.wmFlags.length; ++i) {
        if (entry.wmFlags[i] === 'skip-menu') {
          entry.wmFlags[i] = 'menu::skip'
        }
      }
    }

    const itemSearch = config.widgets.find(w => w.wmType === 'item-search') as widget.Widget
    itemSearch.wmTitle = '{icon=fa-search}'
    const settings = config.widgets.find(w => w.wmType === 'settings') as widget.Widget
    settings.wmTitle = '{icon=fa-cog}'

    // make sure icon for settings comes first in the widget menu
    config.widgets.sort((a, b) => {
      if (a.wmType === 'settings') return -1
      if (b.wmType === 'settings') return 1
      return 0
    })

    config.configVersion = 17
  }

  if (config.configVersion < 18) {
    config.useIntlSite = (config.language === 'cmn-Hant' && config.realm === 'pc-ggg')

    config.configVersion = 18
  }

  if (config.configVersion < 19) {
    config.game = 'poe1'
    config.gameLeagues = {
      poe1: config.leagueId,
      poe2: undefined
    }

    config.configVersion = 19
  }
}

/**
 * Runs sequential schema migrations on a loaded configuration object up to the
 * current `configVersion` (19).
 * @param _config - Parsed JSON configuration from disk.
 * @param getDefaultWidgets - Factory returning default widget instances when migrations introduce new widgets.
 * @returns Migrated configuration object.
 */
export function upgradeConfig (
  _config: Config,
  getDefaultWidgets: () => widget.Widget[]
): Config {
  const config = _config as MutableConfig

  migrateToV10(config, getDefaultWidgets)
  migrateToV16(config, getDefaultWidgets)
  backfillMissingFields(config)
  migrateToV19(config)

  return config as unknown as Config
}
/* eslint-enable */
