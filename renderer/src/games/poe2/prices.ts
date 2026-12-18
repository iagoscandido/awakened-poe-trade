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

const POE2_UNIQUE_TYPES: Array<[string, string]> = [
  ['UniqueWeapon', 'unique-weapons'],
  ['UniqueArmour', 'unique-armours'],
  ['UniqueAccessory', 'unique-accessories'],
  ['UniqueFlask', 'unique-flasks'],
  ['UniqueCharm', 'unique-charms'],
  ['UniqueJewel', 'unique-jewels']
]

/**
 * Fetches PoE 2 economy snapshots from `poe.ninja` (Currency Exchange +
 * Unique Stash Overviews) and normalizes them into `IPriceDatabaseEntry[]`.
 * @param leagueId - Active PoE 2 league identifier.
 * @param signal - AbortSignal for cancelling superseded requests.
 * @returns Normalized price database entries for PoE 2.
 */
export async function loadPoe2NinjaPrices (
  leagueId: string,
  signal: AbortSignal
): Promise<IPriceDatabaseEntry[]> {
  const nextDb: IPriceDatabaseEntry[] = []

  const currResp = await Host.proxy(poe2Adapter.getPoeNinjaExchangeOverviewUrl(leagueId, 'Currency'), {
    signal
  })
  if (currResp.ok) {
    const data = await currResp.json() as {
      core?: { items?: Array<{ id: string, name: string }> }
      items?: Array<{ id: string, name: string }>
      lines?: Array<{ id: string, primaryValue?: number, sparkline?: { data?: Array<number | null> } }>
    }
    const nameById = new Map([
      ...(data.core?.items ?? []),
      ...(data.items ?? [])
    ].map(i => [i.id, i.name]))
    const normalized = (data.lines ?? [])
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
    nextDb.push({ ns: 'ITEM', url: 'currency', lines: normalized })
  }

  const uniqueResponses = await Promise.all(POE2_UNIQUE_TYPES.map(async ([type, url]) => {
    try {
      const resp = await Host.proxy(poe2Adapter.getPoeNinjaStashOverviewUrl(leagueId, type), {
        signal
      })
      if (!resp.ok) return null
      const data = await resp.json() as {
        lines?: Array<{ name: string, variant?: string, chaosValue?: number, exaltedValue?: number, sparkline?: { data?: Array<number | null> } }>
      }
      const lines = (data.lines ?? [])
        .map(line => JSON.stringify({
          name: line.name,
          variant: line.variant,
          chaos: line.exaltedValue ?? line.chaosValue ?? 0,
          graph: line.sparkline?.data ?? []
        }))
        .join('\n')
      return { ns: 'UNIQUE', url, lines }
    } catch {
      return null
    }
  }))

  for (const entry of uniqueResponses) {
    if (entry && entry.lines.length) nextDb.push(entry)
  }

  return nextDb
}
