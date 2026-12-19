import type { GameVersion } from '@ipc/types'
import type { IGameAdapter } from './types'
import { poe1Adapter } from './poe1'
import { poe2Adapter } from './poe2'

export type {
  IGameAdapter,
  IGameLeague,
  IHourlyVolumeDisplay,
  IPriceDatabaseEntry
} from './types'
export { poe1Adapter } from './poe1'
export { poe2Adapter } from './poe2'

const ADAPTERS: Record<GameVersion, IGameAdapter> = {
  poe1: poe1Adapter,
  poe2: poe2Adapter
}

/**
 * Returns the game adapter for the given game version.
 * @param game - Target game version (`'poe1'` or `'poe2'`).
 * @returns The matching `IGameAdapter` implementation.
 */
export function getGameAdapter (game: GameVersion = 'poe1'): IGameAdapter {
  return ADAPTERS[game]
}
