import { describe, it, expect } from 'vitest'
import type { Config } from './types'
import { getConfigForHost } from './host-projection'

/**
 * Builds a minimal valid `Config` fixture for testing `getConfigForHost`.
 * @param overrides - Partial fields to override on the fixture.
 * @returns Typed configuration fixture.
 */
function makeConfigFixture (overrides: Partial<Config> = {}): Config {
  return {
    configVersion: 19,
    game: 'poe1',
    gameLeagues: { poe1: 'Standard', poe2: undefined },
    leagueId: 'Standard',
    overlayKey: 'Shift + Space',
    overlayBackground: 'rgba(0,0,0,0.2)',
    overlayBackgroundClose: true,
    restoreClipboard: true,
    commands: [
      { text: '/hideout', hotkey: 'F5', send: true },
      { text: '/exit', hotkey: null, send: true }
    ],
    clientLog: '/tmp/Client.txt',
    gameConfig: '/tmp/production_Config.ini',
    windowTitle: 'Path of Exile',
    logKeys: false,
    accountName: 'tester',
    stashScroll: true,
    language: 'en',
    realm: 'pc-ggg',
    useIntlSite: false,
    fontSize: 16,
    showAttachNotification: true,
    widgets: [
      {
        wmId: 1,
        wmType: 'price-check',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: 'exclusive',
        wmFlags: ['hide-on-blur'],
        hotkey: 'D',
        hotkeyHold: 'Ctrl',
        hotkeyLocked: 'Ctrl + Alt + D'
      },
      {
        wmId: 2,
        wmType: 'item-check',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: 'exclusive',
        wmFlags: [],
        hotkey: 'F',
        wikiKey: 'Alt + W',
        craftOfExileKey: 'Alt + C',
        poedbKey: 'Alt + P',
        stashSearchKey: 'Alt + S'
      },
      {
        wmId: 3,
        wmType: 'delve-grid',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: [],
        toggleKey: 'G'
      },
      {
        wmId: 4,
        wmType: 'stash-search',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: [],
        enableHotkeys: true,
        entries: [
          { id: 1, text: 'map', hotkey: 'Ctrl + 1' },
          { id: 2, text: 'ignored', hotkey: null }
        ]
      },
      {
        wmId: 5,
        wmType: 'stash-search',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: [],
        enableHotkeys: false,
        entries: [
          { id: 1, text: 'disabled', hotkey: 'Ctrl + 2' }
        ]
      },
      {
        wmId: 6,
        wmType: 'timer',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: [],
        toggleKey: 'F7',
        resetKey: 'F8'
      },
      {
        wmId: 7,
        wmType: 'item-search',
        wmTitle: '',
        wmWants: 'hide',
        wmZorder: null,
        wmFlags: [],
        ocrGemsKey: 'Alt + G'
      }
    ] as unknown as Config['widgets'],
    ...overrides
  }
}

describe('getConfigForHost', () => {
  it('projects scalar host settings and flattens shortcuts from widgets and commands', () => {
    const hostCfg = getConfigForHost(makeConfigFixture())

    expect(hostCfg.game).toBe('poe1')
    expect(hostCfg.windowTitle).toBe('Path of Exile')
    expect(hostCfg.restoreClipboard).toBe(true)
    expect(hostCfg.clientLog).toBe('/tmp/Client.txt')
    expect(hostCfg.gameConfig).toBe('/tmp/production_Config.ini')
    expect(hostCfg.stashScroll).toBe(true)
    expect(hostCfg.overlayKey).toBe('Shift + Space')
    expect(hostCfg.logKeys).toBe(false)
    expect(hostCfg.language).toBe('en')

    expect(hostCfg.shortcuts).toEqual([
      {
        shortcut: 'Ctrl + D',
        action: { type: 'copy-item', target: 'price-check', focusOverlay: false },
        keepModKeys: true
      },
      {
        shortcut: 'Ctrl + Alt + D',
        action: { type: 'copy-item', target: 'price-check', focusOverlay: true }
      },
      {
        shortcut: 'Shift + Space',
        action: { type: 'toggle-overlay' },
        keepModKeys: true
      },
      { shortcut: 'Alt + W', action: { type: 'copy-item', target: 'open-wiki' } },
      { shortcut: 'Alt + C', action: { type: 'copy-item', target: 'open-craft-of-exile' } },
      { shortcut: 'Alt + P', action: { type: 'copy-item', target: 'open-poedb' } },
      { shortcut: 'Alt + S', action: { type: 'copy-item', target: 'search-similar' } },
      { shortcut: 'F', action: { type: 'copy-item', target: 'item-check', focusOverlay: true } },
      { shortcut: 'G', action: { type: 'trigger-event', target: 'delve-grid' }, keepModKeys: true },
      { shortcut: 'F5', action: { type: 'paste-in-chat', text: '/hideout', send: true } },
      { shortcut: 'Ctrl + 1', action: { type: 'stash-search', text: 'map' } },
      { shortcut: 'F7', keepModKeys: true, action: { type: 'trigger-event', target: 'stopwatch-start-stop:6' } },
      { shortcut: 'F8', keepModKeys: true, action: { type: 'trigger-event', target: 'stopwatch-reset:6' } },
      { shortcut: 'Alt + G', keepModKeys: true, action: { type: 'ocr-text', target: 'heist-gems' } }
    ])
  })

  it('preserves PoE 2 game and window title fields', () => {
    const hostCfg = getConfigForHost(makeConfigFixture({
      game: 'poe2',
      windowTitle: 'Path of Exile 2',
      language: 'pt-BR'
    }))

    expect(hostCfg.game).toBe('poe2')
    expect(hostCfg.windowTitle).toBe('Path of Exile 2')
    expect(hostCfg.language).toBe('pt-BR')
  })
})
