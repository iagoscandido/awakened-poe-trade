/**
 * Displayed price range normalized into primary currency (`chaos`) or `div`.
 */
export interface CurrencyValue {
  min: number
  max: number
  currency: 'chaos' | 'div'
}

/**
 * Converts a primary-currency count into Divine Orbs using the active exchange rate.
 * @param count - Amount in primary currency units.
 * @param xchgRate - Active Divine exchange rate (falls back to `9999` if unavailable).
 * @returns Equivalent Divine Orb value.
 */
export function chaosToStable (count: number, xchgRate: number | undefined): number {
  return count / (xchgRate || 9999)
}

/**
 * Selects `chaos` or `div` display units automatically based on the active exchange rate.
 * @param value - Single amount or `[min, max]` range in primary currency units.
 * @param xchgRate - Active Divine exchange rate.
 * @returns Normalized currency value range.
 */
export function autoCurrency (
  value: number | [number, number],
  xchgRate: number | undefined
): CurrencyValue {
  if (Array.isArray(value)) {
    if (value[1] > (xchgRate || 9999)) {
      return { min: chaosToStable(value[0], xchgRate), max: chaosToStable(value[1], xchgRate), currency: 'div' }
    }
    return { min: value[0], max: value[1], currency: 'chaos' }
  }
  if (value > ((xchgRate || 9999) * 0.94)) {
    if (value < ((xchgRate || 9999) * 1.06)) {
      return { min: 1, max: 1, currency: 'div' }
    } else {
      return { min: chaosToStable(value, xchgRate), max: chaosToStable(value, xchgRate), currency: 'div' }
    }
  }
  return { min: value, max: value, currency: 'chaos' }
}

/**
 * Formats a numeric price value for compact overlay display.
 * @param value - Numeric price value.
 * @param fraction - When `true`, formats values below `1` as `1 / N` fractions.
 * @returns Human-readable rounded string with hair-space punctuation.
 */
export function displayRounding (value: number, fraction: boolean = false): string {
  if (fraction && Math.abs(value) < 1) {
    if (value === 0) return '0'
    const r = `1\u200A/\u200A${displayRounding(1 / value)}`
    return r === '1\u200A/\u200A1' ? '1' : r
  }
  if (Math.abs(value) < 10) {
    return Number(value.toFixed(1)).toString().replace('.', '\u200A.\u200A')
  }
  return Math.round(value).toString()
}
