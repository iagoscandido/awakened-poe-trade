import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'
import type { ServerEvents } from './server'

export class Logger {
  history = ''
  private logFilePath: string

  constructor (
    private server: ServerEvents
  ) {
    this.logFilePath = path.resolve(app.getAppPath(), '..', 'debug.log')
    this.server.onEventAnyClient('CLIENT->MAIN::log-entry', (e) => {
      this.write(e.message)
    })
  }

  write (message: string) {
    message = `[${new Date().toLocaleTimeString()}] ${message}\n`
    this.history += message
    process.stdout.write(message)
    try {
      fs.appendFileSync(this.logFilePath, message, 'utf-8')
    } catch {
      // ignore disk write errors
    }
    this.server.sendEventTo('broadcast', {
      name: 'MAIN->CLIENT::log-entry',
      payload: { message }
    })
  }
}
