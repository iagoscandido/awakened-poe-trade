import { app } from 'electron'
import type { Server } from 'http'
import type { HostState } from '../../../ipc/types'
import type { AppUpdater } from '../AppUpdater'
import type { ConfigStore } from '../host-files/ConfigStore'

/**
 * Attaches the `/config` HTTP endpoint returning host version, updater state,
 * and serialized configuration contents.
 * @param server - HTTP server instance.
 * @param appUpdater - Active auto-updater instance.
 * @param configStore - Configuration persistence store.
 */
export function attachConfigRoute (
  server: Server,
  appUpdater: AppUpdater,
  configStore: ConfigStore
): void {
  server.addListener('request', async (req, res) => {
    if (req.url === '/config') {
      res.setHeader('content-type', 'application/json')
      const resBody: HostState = {
        version: app.getVersion(),
        updater: appUpdater.info,
        contents: await configStore.load()
      }
      res.end(JSON.stringify(resBody))
    }
  })
}
