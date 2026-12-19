import { describe, it, expect } from 'vitest'
import type * as widget from '../overlay/widgets'
import type { Config } from './types'
import { upgradeConfig } from './migrations'

/**
 * Returns minimal default widget templates for migration tests without loading Vue SFCs.
 * @returns Array of default widget definitions needed by `upgradeConfig`.
 */
function makeDefaultWidgets (): widget.Widget[] {
  return [
    { wmId: 1, wmType: 'image-strip', wmTitle: '', wmWants: 'hide', wmZorder: null, wmFlags: [], images: [] },
    { wmId: 2, wmType: 'delve-grid', wmTitle: '', wmWants: 'hide', wmZorder: null, wmFlags: [] },
    { wmId: 3, wmType: 'settings', wmTitle: '', wmWants: 'hide', wmZorder: 'exclusive', wmFlags: [] },
    { wmId: 4, wmType: 'item-search', wmTitle: '', wmWants: 'hide', wmZorder: null, wmFlags: [] }
  ] as unknown as widget.Widget[]
}

describe('upgradeConfig', () => {
  it('migrates legacy v2 config sequentially up to v19', () => {
    const legacy = {
      configVersion: 2,
      leagueId: 'Settlers',
      language: 'zh_TW',
      logLevel: 'debug',
      priceCheckKey: 'D',
      priceCheckKeyHold: 'Ctrl',
      priceCheckLocked: 'Ctrl + Alt + D',
      showSeller: false,
      searchStatRange: 10,
      priceCheckShowCursor: true,
      mapCheckKey: 'F',
      wikiKey: 'Alt + W',
      craftOfExileKey: 'Alt + C',
      delveGridKey: 'G',
      commands: [{ text: '/hideout', hotkey: 'F5' }],
      widgets: [
        { wmId: 1, wmType: 'menu', wmFlags: ['skip-menu'] },
        { wmId: 2, wmType: 'price-check', wmFlags: ['skip-menu'] },
        {
          wmId: 3,
          wmType: 'map-check',
          wmFlags: [],
          selectedStats: [
            { matchRef: 'Reflect', valueDanger: true },
            { matchRef: 'No Regen', valueWarning: true },
            { matchRef: 'Extra Pack', valueDesirable: true },
            { matchRef: 'Other' }
          ]
        },
        {
          wmId: 4,
          wmType: 'image-strip',
          wmFlags: [],
          images: [{ url: 'app-file://cheat.png' }]
        },
        { wmId: 5, wmType: 'stash-search', wmFlags: [] }
      ]
    } as unknown as Config

    const upgraded = upgradeConfig(legacy, makeDefaultWidgets)

    expect(upgraded.configVersion).toBe(19)
    expect(upgraded.game).toBe('poe1')
    expect(upgraded.gameLeagues).toEqual({ poe1: 'Settlers', poe2: undefined })
    expect(upgraded.language).toBe('cmn-Hant')
    expect(upgraded.realm).toBe('pc-ggg')
    expect(upgraded.useIntlSite).toBe(true)
    expect(upgraded.logKeys).toBe(false)
    expect(upgraded.showAttachNotification).toBe(true)
    expect(upgraded.commands[0].send).toBe(true)
    expect(upgraded.widgets[0].wmType).toBe('settings')

    const priceCheck = upgraded.widgets.find(w => w.wmType === 'price-check') as unknown as Record<string, unknown>
    expect(priceCheck.showRateLimitState).toBe(true)
    expect(priceCheck.apiLatencySeconds).toBe(2)
    expect(priceCheck.chaosPriceThreshold).toBe(0)
    expect(priceCheck.hotkey).toBe('D')
    expect(priceCheck.merchantOnly).toBe(true)
    expect(priceCheck.defaultCurrency).toBeNull()
    expect(priceCheck.builtinBrowser).toBe(false)
    expect(priceCheck.wmFlags).toEqual(['menu::skip'])

    const itemCheck = upgraded.widgets.find(w => w.wmType === 'item-check') as unknown as {
      hotkey: string
      wikiKey: string
      poedbKey: null
      craftOfExileKey: string
      stashSearchKey: null
      maps: { profile: number, showNewStats: boolean, selectedStats: Array<{ matcher: string, decision: string }> }
    }
    expect(itemCheck.hotkey).toBe('F')
    expect(itemCheck.wikiKey).toBe('Alt + W')
    expect(itemCheck.poedbKey).toBeNull()
    expect(itemCheck.craftOfExileKey).toBe('Alt + C')
    expect(itemCheck.stashSearchKey).toBeNull()
    expect(itemCheck.maps.profile).toBe(1)
    expect(itemCheck.maps.showNewStats).toBe(false)
    expect(itemCheck.maps.selectedStats).toEqual([
      { matcher: 'Reflect', decision: 'd--' },
      { matcher: 'No Regen', decision: 'w--' },
      { matcher: 'Extra Pack', decision: 'g--' },
      { matcher: 'Other', decision: 's--' }
    ])

    const imgStrip = upgraded.widgets.find(w => w.wmType === 'image-strip' && w.wmId === 4) as unknown as {
      images: Array<{ id: number, url: string }>
    }
    expect(imgStrip.images).toEqual([{ id: 0, url: 'cheat.png' }])

    const stashSearch = upgraded.widgets.find(w => w.wmType === 'stash-search') as unknown as { enableHotkeys: boolean }
    expect(stashSearch.enableHotkeys).toBe(true)
  })

  it('preserves existing v19 PoE 2 configuration without overwriting game or leagues', () => {
    const poe2Cfg = {
      configVersion: 19,
      game: 'poe2',
      gameLeagues: { poe1: 'Standard', poe2: 'Dawn of the Hunt' },
      leagueId: 'Dawn of the Hunt',
      logKeys: true,
      widgets: [
        { wmId: 1, wmType: 'price-check', wmFlags: [], merchantOnly: false, defaultCurrency: 'exalted_divine' }
      ]
    } as unknown as Config

    const upgraded = upgradeConfig(poe2Cfg, makeDefaultWidgets)

    expect(upgraded.configVersion).toBe(19)
    expect(upgraded.game).toBe('poe2')
    expect(upgraded.gameLeagues).toEqual({ poe1: 'Standard', poe2: 'Dawn of the Hunt' })
    expect(upgraded.logKeys).toBe(true)
    const priceCheck = upgraded.widgets[0] as unknown as Record<string, unknown>
    expect(priceCheck.merchantOnly).toBe(false)
    expect(priceCheck.defaultCurrency).toBe('exalted_divine')
  })
})
