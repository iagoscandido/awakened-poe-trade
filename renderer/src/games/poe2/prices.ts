import { Host } from '@/web/background/IPC'
import type { IHourlyVolumeDisplay, IPriceDatabaseEntry } from '../types'

export type { IHourlyVolumeDisplay, IPriceDatabaseEntry }

/**
 * Builds the `poe.ninja` PoE 2 Currency Exchange overview endpoint URL.
 * @param leagueId - Active PoE 2 league identifier.
 * @param type - Exchange overview category type.
 * @returns Relative proxy URL without protocol.
 */
export function getPoe2ExchangeOverviewUrl (leagueId: string, type: string): string {
  return `poe.ninja/poe2/api/economy/exchange/current/overview?league=${leagueId}&type=${type}`
}

/**
 * Builds the `poe.ninja` PoE 2 Stash item overview endpoint URL.
 * @param leagueId - Active PoE 2 league identifier.
 * @param type - Stash overview category type.
 * @returns Relative proxy URL without protocol.
 */
export function getPoe2StashOverviewUrl (leagueId: string, type: string): string {
  return `poe.ninja/poe2/api/economy/stash/current/item/overview?league=${leagueId}&type=${type}`
}

const POE2_EXCHANGE_TYPES: Array<[string, string]> = [
  ['Currency', 'currency'],
  ['Fragments', 'fragments'],
  ['Runes', 'runes'],
  ['SoulCores', 'soul-cores'],
  ['Essences', 'essences'],
  ['UncutGems', 'uncut-gems'],
  ['Delirium', 'delirium'],
  ['Breach', 'breach'],
  ['Ritual', 'ritual'],
  ['Expedition', 'expedition']
]

const POE2_STASH_TYPES: Array<[string, string, 'UNIQUE' | 'ITEM']> = [
  ['UniqueWeapons', 'unique-weapons', 'UNIQUE'],
  ['UniqueArmours', 'unique-armours', 'UNIQUE'],
  ['UniqueAccessories', 'unique-accessories', 'UNIQUE'],
  ['UniqueFlasks', 'unique-flasks', 'UNIQUE'],
  ['UniqueCharms', 'unique-charms', 'UNIQUE'],
  ['UniqueJewels', 'unique-jewels', 'UNIQUE'],
  ['UniqueTablets', 'unique-tablets', 'UNIQUE'],
  ['UniqueSanctumRelics', 'unique-relics', 'UNIQUE'],
  ['PrecursorTablets', 'precursor-tablets', 'ITEM']
]

interface IPoe2NinjaCore {
  primary?: string
  rates?: Record<string, number>
  items?: Array<{ id: string, name: string }>
}

/**
 * Converts a poe.ninja PoE 2 `primaryValue` into Exalted Orb units using `core.rates`.
 * @param primaryValue - Raw value in `core.primary` units.
 * @param core - Response `core` metadata containing `primary` currency and `rates`.
 * @returns Value normalized to Exalted Orbs.
 */
export function normalizePoe2PrimaryValue (
  primaryValue: number | undefined,
  core: IPoe2NinjaCore | undefined
): number {
  const value = primaryValue ?? 0
  if (core?.primary === 'divine' && core.rates?.exalted) {
    return value * core.rates.exalted
  }
  return value
}

/**
 * Formats an hourly trade volume (in Exalted Orbs/hour) with a liquidity tier.
 * @param hourlyExalted - Normalized hourly volume in Exalted Orbs.
 * @param divRate - Current Exalted-per-Divine exchange rate, if available.
 * @returns Formatted text and liquidity classification.
 */
export function formatHourlyVolume (
  hourlyExalted: number,
  divRate: number | undefined
): IHourlyVolumeDisplay {
  let text: string
  if (divRate && divRate > 0 && hourlyExalted >= divRate) {
    const divPerHour = hourlyExalted / divRate
    text = divPerHour >= 10
      ? `${Math.round(divPerHour)} div/h`
      : `${divPerHour.toFixed(1)} div/h`
  } else if (hourlyExalted >= 1000) {
    text = `${(hourlyExalted / 1000).toFixed(1)}k ex/h`
  } else if (hourlyExalted >= 1) {
    text = `${Math.round(hourlyExalted)} ex/h`
  } else {
    text = '< 1 ex/h'
  }

  if (hourlyExalted >= 100) {
    return { text, liquidity: 'high', label: 'Alta' }
  }
  if (hourlyExalted >= 15) {
    return { text, liquidity: 'medium', label: 'Média' }
  }
  return { text, liquidity: 'low', label: 'Baixa' }
}

/**
 * Fetches PoE 2 economy snapshots from `poe.ninja` Currency Exchange and Stash
 * (Uniques) endpoints and normalizes them into `IPriceDatabaseEntry[]`.
 * @param leagueId - Active PoE 2 league identifier.
 * @param signal - AbortSignal for cancelling superseded requests.
 * @returns Normalized price database entries for PoE 2.
 */
export async function loadPoe2NinjaPrices (
  leagueId: string,
  signal: AbortSignal,
  proxyFetch: typeof fetch = Host.proxy
): Promise<IPriceDatabaseEntry[]> {
  const exchangePromise = Promise.all(POE2_EXCHANGE_TYPES.map(async ([type, url]) => {
    try {
      const resp = await proxyFetch(getPoe2ExchangeOverviewUrl(leagueId, type), {
        signal
      })
      if (!resp.ok) return null
      const data = await resp.json() as {
        core?: IPoe2NinjaCore
        items?: Array<{ id: string, name: string }>
        lines?: Array<{
          id: string
          primaryValue?: number
          volumePrimaryValue?: number
          sparkline?: { data?: Array<number | null> }
        }>
      }
      const nameById = new Map([
        ...(data.core?.items ?? []),
        ...(data.items ?? [])
      ].map(i => [i.id, i.name]))
      const lines = (data.lines ?? [])
        .map(line => {
          const name = nameById.get(line.id) ?? line.id
          const hourlyVolume = (typeof line.volumePrimaryValue === 'number' && line.volumePrimaryValue > 0)
            ? normalizePoe2PrimaryValue(line.volumePrimaryValue, data.core) / 24
            : undefined
          return JSON.stringify({
            name,
            variant: undefined,
            chaos: normalizePoe2PrimaryValue(line.primaryValue, data.core),
            graph: line.sparkline?.data ?? [],
            volume: hourlyVolume
          })
        })
        .join('\n')
      return lines.length ? { ns: 'ITEM', url, lines } : null
    } catch {
      return null
    }
  }))

  const stashPromise = Promise.all(POE2_STASH_TYPES.map(async ([type, url, ns]) => {
    try {
      const resp = await proxyFetch(getPoe2StashOverviewUrl(leagueId, type), {
        signal
      })
      if (!resp.ok) return null
      const data = await resp.json() as {
        core?: IPoe2NinjaCore
        lines?: Array<{
          name: string
          baseType?: string
          variant?: string
          corrupted?: boolean
          primaryValue?: number
          sparkLine?: { data?: Array<number | null> }
          sparkline?: { data?: Array<number | null> }
        }>
      }
      const lines = (data.lines ?? [])
        .filter(line => !line.corrupted)
        .map(line => {
          const resolvedVariant = ns === 'UNIQUE'
            ? (line.variant ?? (type === 'UniqueFlasks' ? undefined : type === 'UniqueSanctumRelics' ? 'Relic' : line.baseType))
            : line.variant
          return JSON.stringify({
            name: line.name,
            variant: resolvedVariant,
            chaos: normalizePoe2PrimaryValue(line.primaryValue, data.core),
            graph: line.sparkLine?.data ?? line.sparkline?.data ?? []
          })
        })
        .join('\n')
      return lines.length ? { ns, url, lines } : null
    } catch {
      return null
    }
  }))

  const [exchangeEntries, stashEntries] = await Promise.all([exchangePromise, stashPromise])
  return [...exchangeEntries, ...stashEntries]
    .filter((entry): entry is IPriceDatabaseEntry => entry !== null)
}
