import type { Component } from 'vue'
import SettingsHotkeys from './hotkeys.vue'
import SettingsChat from './chat.vue'
import SettingsGeneral from './general.vue'
import SettingsAbout from './about.vue'
import SettingsPricecheck from '../price-check/settings-price-check.vue'
import SettingsItemcheck from '../item-check/settings-item-check.vue'
import SettingsDebug from './debug.vue'
import SettingsMaps from '../map-check/settings-maps.vue'
import SettingsStashSearch from '../stash-search/stash-search-editor.vue'
import SettingsStopwatch from '../stopwatch/settings-stopwatch.vue'
import SettingsCurrencyTicker from '../currency-ticker/settings-currency-ticker.vue'
import SettingsItemSearch from '../item-search/settings-item-search.vue'

/**
 * Single navigation entry inside the settings sidebar.
 */
export interface IMenuEntry {
  id: string
  icon: string
  keywords: string
  component: Component
  poe1Only?: boolean
}

/**
 * Grouped section displayed in the settings sidebar.
 */
export interface IMenuSection {
  labelKey: string
  items: IMenuEntry[]
}

/**
 * Returns the settings menu sections applicable to a specific widget type
 * or the global settings window when `type` is omitted.
 * @param type - Optional widget `wmType`.
 * @returns Ordered list of sidebar sections.
 */
export function menuSectionsByType (type?: string): IMenuSection[] {
  switch (type) {
    case 'stash-search':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'stash', icon: 'fa-box-open', keywords: 'stash search', component: SettingsStashSearch }] }]
    case 'timer':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'timer', icon: 'fa-stopwatch', keywords: 'timer stopwatch', component: SettingsStopwatch }] }]
    case 'currency-ticker':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'ticker', icon: 'fa-exchange-alt', keywords: 'currency ticker cambio divine exalted', component: SettingsCurrencyTicker }] }]
    case 'item-check':
      return [{
        labelKey: 'settings.section_widget',
        items: [
          { id: 'item-check', icon: 'fa-search', keywords: 'item check', component: SettingsItemcheck },
          { id: 'maps', icon: 'fa-map', keywords: 'maps waystones', component: SettingsMaps, poe1Only: true }
        ]
      }]
    case 'price-check':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'price-check', icon: 'fa-coins', keywords: 'price check trade dps', component: SettingsPricecheck }] }]
    case 'item-search':
      return [{ labelKey: 'settings.section_widget', items: [{ id: 'item-search', icon: 'fa-list', keywords: 'item search', component: SettingsItemSearch }] }]
    default:
      return [
        {
          labelKey: 'settings.section_essential',
          items: [
            { id: 'general', icon: 'fa-sliders-h', keywords: 'geral general game league liga poe1 poe2 language idioma', component: SettingsGeneral },
            { id: 'hotkeys', icon: 'fa-keyboard', keywords: 'hotkeys atalhos teclas shortcut', component: SettingsHotkeys },
            { id: 'price-check', icon: 'fa-coins', keywords: 'price check trade dps tier filtro moeda currency', component: SettingsPricecheck }
          ]
        },
        {
          labelKey: 'settings.section_tools',
          items: [
            { id: 'item-check', icon: 'fa-search', keywords: 'item check wiki poedb', component: SettingsItemcheck },
            { id: 'maps', icon: 'fa-map', keywords: 'maps mapas waystones mods', component: SettingsMaps, poe1Only: true },
            { id: 'chat', icon: 'fa-comment-dots', keywords: 'chat comandos whisper', component: SettingsChat }
          ]
        },
        {
          labelKey: 'settings.section_system',
          items: [
            { id: 'debug', icon: 'fa-bug', keywords: 'debug log logs', component: SettingsDebug },
            { id: 'about', icon: 'fa-info-circle', keywords: 'about sobre versao version', component: SettingsAbout }
          ]
        }
      ]
  }
}

/**
 * Flattens `menuSectionsByType` into component matrices for initial widget tab selection.
 * @param type - Optional widget `wmType`.
 * @returns Array of component arrays grouped by section.
 */
export function menuByType (type?: string): Component[][] {
  return menuSectionsByType(type).map(s => s.items.map(i => i.component))
}
