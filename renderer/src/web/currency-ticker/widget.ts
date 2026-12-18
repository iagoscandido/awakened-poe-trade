import type { GameVersion } from '@ipc/types'
import type { Widget, Anchor } from '../overlay/widgets'

/**
 * A single currency exchange pair displayed in the Currency Ticker widget.
 */
export interface ICurrencyPair {
  from: string
  to: string
}

/**
 * Configuration model for the Currency Ticker overlay widget.
 */
export interface ICurrencyTickerWidget extends Widget {
  anchor: Anchor
  orientation: 'horizontal' | 'vertical'
  showTrend?: boolean
  pairs: ICurrencyPair[]
}

/**
 * Supported currency options for the ticker settings editor.
 */
export const TICKER_CURRENCIES = [
  'Divine Orb',
  'Exalted Orb',
  'Chaos Orb',
  'Orb of Alchemy',
  'Regal Orb',
  'Mirror of Kalandra'
] as const

/**
 * Returns default currency pairs tailored to the active Path of Exile game.
 * @param game - Active game version (`'poe1'` or `'poe2'`).
 * @returns Default list of exchange pairs.
 */
export function defaultPairsForGame (game: GameVersion): ICurrencyPair[] {
  if (game === 'poe2') {
    return [
      { from: 'Divine Orb', to: 'Exalted Orb' },
      { from: 'Chaos Orb', to: 'Exalted Orb' }
    ]
  }
  return [
    { from: 'Divine Orb', to: 'Chaos Orb' }
  ]
}
