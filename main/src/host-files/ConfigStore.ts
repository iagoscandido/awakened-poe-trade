import type { ServerEvents } from '../server'
import type { GameVersion } from '../../../ipc/types'
import { app } from 'electron'
import fs from 'fs/promises'
import path from 'path'

interface IGameProfilePointer {
  activeGame: GameVersion
}

/**
 * Validates a raw value as a supported `GameVersion`.
 * @param raw - Untrusted value parsed from JSON.
 * @returns `'poe1'` or `'poe2'` if valid, otherwise `undefined`.
 */
function normalizeGameVersion (raw: unknown): GameVersion | undefined {
  return (raw === 'poe1' || raw === 'poe2') ? raw : undefined
}

/**
 * Persists isolated per-game configuration files (`config-poe1.json` and
 * `config-poe2.json`) alongside a `game-profile.json` active-game pointer.
 */
export class ConfigStore {
  private isTmpFile = false
  private dataDir = path.join(app.getPath('userData'), 'apt-data')
  private legacyCfgPath = path.join(this.dataDir, 'config.json')
  private profilePointerPath = path.join(this.dataDir, 'game-profile.json')
  private activeGame: GameVersion = 'poe1'

  constructor (server: ServerEvents) {
    server.onEventAnyClient('CLIENT->MAIN::save-config', (cfg) => {
      this.save(cfg.contents, cfg.isTemporary)
      server.sendEventTo('broadcast', {
        name: 'MAIN->CLIENT::config-changed',
        payload: { contents: cfg.contents }
      })
    })
  }

  /**
   * Resolves the config file path for a specific game version.
   * @param game - Target game version (`'poe1'` or `'poe2'`).
   * @returns Absolute path to `config-<game>.json` (or `.tmp` when temporary).
   */
  private getConfigPath (game: GameVersion): string {
    const base = path.join(this.dataDir, `config-${game}.json`)
    return this.isTmpFile ? `${base}.tmp` : base
  }

  /**
   * Migrates a legacy single-file `config.json` into the per-game layout on first load.
   * @returns Legacy config JSON string if present and migrated, otherwise `null`.
   */
  private async migrateLegacyConfig (): Promise<string | null> {
    try {
      const legacy = await fs.readFile(this.legacyCfgPath, 'utf8')
      const parsed = JSON.parse(legacy) as { game?: unknown }
      this.activeGame = normalizeGameVersion(parsed.game) ?? this.activeGame
      await fs.mkdir(this.dataDir, { recursive: true })
      await fs.writeFile(this.getConfigPath(this.activeGame), legacy)
      await fs.writeFile(this.profilePointerPath, JSON.stringify({ activeGame: this.activeGame }))
      return legacy
    } catch {
      return null
    }
  }

  /**
   * Loads the active game's configuration file, migrating legacy `config.json`
   * on first run when no per-game file exists yet.
   * @returns Serialized JSON config string, or `null` if none exists.
   */
  async load (): Promise<string | null> {
    try {
      const pointerRaw = await fs.readFile(this.profilePointerPath, 'utf8')
      const pointer = JSON.parse(pointerRaw) as Partial<IGameProfilePointer>
      this.activeGame = normalizeGameVersion(pointer.activeGame) ?? this.activeGame
    } catch {}

    try {
      return await fs.readFile(this.getConfigPath(this.activeGame), 'utf8')
    } catch {}

    return this.migrateLegacyConfig()
  }

  private async save (contents: string, tmp: boolean) {
    if (process.env.VITE_DEV_SERVER_URL) return

    if (tmp && !this.isTmpFile) {
      this.isTmpFile = true
    }

    try {
      const parsed = JSON.parse(contents) as { game?: unknown }
      this.activeGame = normalizeGameVersion(parsed.game) ?? this.activeGame
    } catch {}

    try {
      await fs.mkdir(this.dataDir, { recursive: true })
      await fs.writeFile(this.getConfigPath(this.activeGame), contents)
      await fs.writeFile(this.profilePointerPath, JSON.stringify({ activeGame: this.activeGame }))
    } catch {
      app.exit(1)
    }
  }
}
