import { describe, expect, it } from 'vitest'
import { tradeApiPath, tradeExchangePath, tradeSearchPath } from '@/web/price-check/trade/trade-api-paths'

describe('trade API paths', () => {
  it('uses the PoE 2 search and fetch endpoints', () => {
    expect(tradeApiPath('poe2', 'search')).toBe('/api/trade2/search')
    expect(tradeApiPath('poe2', 'fetch')).toBe('/api/trade2/fetch')
    expect(tradeApiPath('poe2', 'exchange')).toBe('/api/trade2/exchange')
    expect(tradeSearchPath('poe2', 'Rise of the Abyssal', 'search-id'))
      .toBe('trade2/search/poe2/Rise of the Abyssal/search-id')
    expect(tradeExchangePath('poe2', 'Rise of the Abyssal'))
      .toBe('trade2/exchange/poe2/Rise of the Abyssal')
  })

  it('preserves PoE 1 trade routes', () => {
    expect(tradeApiPath('poe1', 'search')).toBe('/api/trade/search')
    expect(tradeApiPath('poe1', 'exchange')).toBe('/api/trade/exchange')
    expect(tradeSearchPath('poe1', 'Standard')).toBe('trade/search/Standard')
    expect(tradeExchangePath('poe1', 'Standard')).toBe('trade/exchange/Standard')
  })
})
