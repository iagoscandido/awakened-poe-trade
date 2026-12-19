import { WebSocketServer, type WebSocket } from 'ws'
import { type AddressInfo } from 'net'
import { createServer } from 'http'
import { EventEmitter } from 'events'
import type { IpcEvent, IpcEventPayload } from '../../ipc/types'
import { ConfigStore } from './host-files/ConfigStore'
import { addFileUploadRoutes } from './host-files/file-uploads'
import { attachConfigRoute } from './server/config-route'
import { resolveListenOptions } from './server/listen-args'
import { attachStaticHandler } from './server/static-handler'
import type { AppUpdater } from './AppUpdater'
import type { Logger } from './RemoteLogger'

export const server = createServer()
const websocketServer = new WebSocketServer({ noServer: true })
let lastActiveClient: WebSocket

addFileUploadRoutes(server)

if (!process.env.VITE_DEV_SERVER_URL) {
  attachStaticHandler(server)
}

const evBus = new EventEmitter()

export function onEventAnyClient<Name extends IpcEvent['name']> (
  name: Name,
  cb: (payload: IpcEventPayload<Name>) => void
) {
  evBus.on(name, cb)
}

export function sendEventTo (
  target: 'last-active' | 'any' | 'broadcast',
  event: IpcEvent
) {
  const msg = JSON.stringify(event)
  if (target === 'broadcast') {
    for (const client of websocketServer.clients) {
      client.send(msg)
    }
  } else {
    lastActiveClient.send(msg)
  }
}

export interface ServerEvents {
  onEventAnyClient: typeof onEventAnyClient
  sendEventTo: typeof sendEventTo
}
export const eventPipe = {
  onEventAnyClient,
  sendEventTo
}

server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/events') {
    return req.destroy()
  }
  websocketServer.handleUpgrade(req, socket, head, (ws) => {
    websocketServer.emit('connection', ws, req)
  })
})

export async function startServer (
  appUpdater: AppUpdater,
  logger: Logger
): Promise<number> {
  const configStore = new ConfigStore(eventPipe)

  websocketServer.on('connection', (socket) => {
    lastActiveClient = socket
    socket.on('message', (bytes) => {
      const event = JSON.parse(bytes.toString('utf-8')) as IpcEvent
      if (event.name === 'CLIENT->MAIN::used-recently') {
        lastActiveClient = socket
      }
      evBus.emit(event.name, event.payload)
    })
    socket.on('close', () => {
      const clients = websocketServer.clients
      if (clients.size === 1) {
        lastActiveClient = clients.values().next().value!
        evBus.emit('CLIENT->MAIN::used-recently', { isOverlay: true })
      }
    })
    sendEventTo('last-active', {
      name: 'MAIN->CLIENT::log-entry',
      payload: { message: logger.history }
    })
  })

  attachConfigRoute(server, appUpdater, configStore)

  const { host, port } = resolveListenOptions(process.argv, Boolean(process.env.VITE_DEV_SERVER_URL))

  return new Promise((resolve, reject) => {
    server.listen({ port, host })
      .once('error', reject)
      .once('listening', () => {
        resolve((server.address() as AddressInfo).port)
      })
  })
}
