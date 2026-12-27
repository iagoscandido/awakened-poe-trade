export type GameCode = 'poe1' | 'poe2'
export type CurrencyCode = 'chaos' | 'div' | 'exalted'

const currencyNames: Record<string, CurrencyCode> = {
  'Chaos Orb': 'chaos',
  'Divine Orb': 'div',
  'Exalted Orb': 'exalted'
}

export function stableCurrencyForGame (game: GameCode): CurrencyCode {
  return game === 'poe2' ? 'exalted' : 'div'
}

export function currencyItemIconForGame (game: GameCode, itemName: string, fallbackIcon: string): string {
  const currency = currencyNames[itemName]
  return game === 'poe2' && currency
    ? currencyIconForGame(game, currency)
    : fallbackIcon
}

export function currencyIconForGame (game: GameCode, currency: CurrencyCode): string {
  const icons = {
    poe1: {
      chaos: 'chaos',
      div: 'divine',
      exalted: 'exa'
    },
    poe2: {
      chaos: 'chaos',
      div: 'divine',
      exalted: 'exalted'
    }
  }
  const prefix = game === 'poe2' ? 'poe2-' : ''

  return `/images/${prefix}${icons[game][currency]}.png`
}
