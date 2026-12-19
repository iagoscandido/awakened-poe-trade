import type * as widget from '../overlay/widgets'
import { registry as widgetRegistry } from '../overlay/widget-registry.js'
import type { Config } from './types'

/**
 * Builds the default application configuration populated from registered widgets.
 * @returns Fresh default `Config` instance targeting `configVersion: 19`.
 */
export const defaultConfig = (): Config => ({
  configVersion: 19,
  game: 'poe1',
  gameLeagues: {
    poe1: undefined,
    poe2: undefined
  },
  overlayKey: 'Shift + Space',
  overlayBackground: 'rgba(129, 139, 149, 0.15)',
  overlayBackgroundClose: true,
  restoreClipboard: false,
  showAttachNotification: true,
  commands: [{
    text: '/hideout',
    hotkey: 'F5',
    send: true
  }, {
    text: '/exit',
    hotkey: 'F9',
    send: true
  }, {
    text: '@last ty',
    hotkey: null,
    send: true
  }, {
    text: '/invite @last',
    hotkey: null,
    send: true
  }, {
    text: '/tradewith @last',
    hotkey: null,
    send: true
  }, {
    text: '/hideout @last',
    hotkey: null,
    send: true
  }],
  clientLog: null,
  gameConfig: null,
  windowTitle: 'Path of Exile',
  logKeys: false,
  accountName: '',
  stashScroll: true,
  language: 'en',
  realm: 'pc-ggg',
  useIntlSite: false,
  fontSize: 16,
  widgets: widgetRegistry.widgets.reduce<widget.Widget[]>((widgets, { widget }) => {
    const res: widget.Widget[] = []
    if (widget.instances === 'single') {
      res.push(widget.initInstance!())
    } else if (widget.instances === 'multi' && widget.defaultInstances != null) {
      res.push(...widget.defaultInstances())
    }
    for (const config of res) {
      config.wmId = widgets.length + 1
      widgets.push(config)
    }
    return widgets
  }, [])
})
