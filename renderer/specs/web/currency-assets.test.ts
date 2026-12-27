import { describe, expect, it } from 'vitest'
import { currencyIconForGame, currencyItemIconForGame, stableCurrencyForGame } from '@/web/currency-assets'

describe('currency assets', () => {
  it('uses the Exalted Orb as PoE 2 stable currency with PoE 2 icons', () => {
    expect(stableCurrencyForGame('poe2')).toBe('exalted')
    expect(currencyIconForGame('poe2', 'exalted')).toBe('/images/poe2-exalted.png')
    expect(currencyIconForGame('poe2', 'chaos')).toBe('/images/poe2-chaos.png')
    expect(currencyIconForGame('poe2', 'div')).toBe('/images/poe2-divine.png')
    expect(currencyItemIconForGame('poe2', 'Divine Orb', '/poe1-divine.png')).toBe('/images/poe2-divine.png')
    expect(currencyItemIconForGame('poe2', 'Exalted Orb', '/poe1-exalted.png')).toBe('/images/poe2-exalted.png')
    expect(currencyItemIconForGame('poe2', 'Orb of Alchemy', '/alchemy.png')).toBe('/alchemy.png')
  })

  it('preserves PoE 1 currency icons and stable currency', () => {
    expect(stableCurrencyForGame('poe1')).toBe('div')
    expect(currencyIconForGame('poe1', 'div')).toBe('/images/divine.png')
    expect(currencyIconForGame('poe1', 'chaos')).toBe('/images/chaos.png')
    expect(currencyItemIconForGame('poe1', 'Divine Orb', '/poe1-divine.png')).toBe('/poe1-divine.png')
  })
})
