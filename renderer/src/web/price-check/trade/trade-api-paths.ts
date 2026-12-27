export type TradeGame = 'poe1' | 'poe2'

export function tradeApiPath (game: TradeGame, operation: 'search' | 'fetch' | 'exchange'): string {
  const api = game === 'poe2' ? 'trade2' : 'trade'
  return `/api/${api}/${operation}`
}

export function tradeSearchPath (game: TradeGame, league: string, searchId?: string): string {
  const base = game === 'poe2'
    ? `trade2/search/poe2/${league}`
    : `trade/search/${league}`
  return searchId ? `${base}/${searchId}` : base
}

export function tradeExchangePath (game: TradeGame, league: string): string {
  return game === 'poe2'
    ? `trade2/exchange/poe2/${league}`
    : `trade/exchange/${league}`
}
