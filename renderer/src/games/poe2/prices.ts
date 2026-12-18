import { Host } from '@/web/background/IPC'
import { poe2Adapter } from '../poe2'

/**
 * Normalized price database section consumed by `Prices.ts`.
 */
export interface IPriceDatabaseEntry {
  ns: string
  url: string
  lines: string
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

/**
 * Fetches PoE 2 economy snapshots from `poe.ninja` Currency Exchange endpoints
 * and normalizes them into `IPriceDatabaseEntry[]`.
 * @param leagueId - Active PoE 2 league identifier.
 * @param signal - AbortSignal for cancelling superseded requests.
 * @returns Normalized price database entries for PoE 2.
 */
export async function loadPoe2NinjaPrices (
  leagueId: string,
  signal: AbortSignal
): Promise<IPriceDatabaseEntry[]> {
  const responses = await Promise.all(POE2_EXCHANGE_TYPES.map(async ([type, url]) => {
    try {
      const resp = await Host.proxy(poe2Adapter.getPoeNinjaExchangeOverviewUrl(leagueId, type), {
        signal
      })
      if (!resp.ok) return null
      const data = await resp.json() as {
        core?: { items?: Array<{ id: string, name: string }> }
        items?: Array<{ id: string, name: string }>
        lines?: Array<{ id: string, primaryValue?: number, sparkline?: { data?: Array<number | null> } }>
      }
      const nameById = new Map([
        ...(data.core?.items ?? []),
        ...(data.items ?? [])
      ].map(i => [i.id, i.name]))
      const lines = (data.lines ?? [])
        .map(line => {
          const name = nameById.get(line.id) ?? line.id
          return JSON.stringify({
            name,
            variant: undefined,
            chaos: line.primaryValue ?? 0,
            graph: line.sparkline?.data ?? []
          })
        })
        .join('\n')
      return lines.length ? { ns: 'ITEM', url, lines } : null
    } catch {
      return null
    }
  }))

  return responses.filter((entry): entry is IPriceDatabaseEntry => entry !== null)
}
