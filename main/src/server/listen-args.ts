/**
 * Resolved host and port binding options for the local HTTP/WebSocket server.
 */
export interface IListenOptions {
  host: string
  port: number
}

/**
 * Parses `--listen=[host][:port]` CLI arguments with dev/prod defaults.
 * @param argv - Process CLI arguments.
 * @param isDevServer - Whether `VITE_DEV_SERVER_URL` is configured.
 * @returns Resolved `{ host, port }` pair.
 */
export function resolveListenOptions (argv: string[], isDevServer: boolean): IListenOptions {
  let port = isDevServer ? 8584 : 0
  let host = '127.0.0.1'
  const listenOpt = argv.find(arg => arg.startsWith('--listen'))
  if (listenOpt) {
    const [hostArg, portArg] = listenOpt.split('=')[1].split(':')
    if (hostArg) host = hostArg
    if (portArg) port = parseInt(portArg, 10)
  }
  return { host, port }
}
