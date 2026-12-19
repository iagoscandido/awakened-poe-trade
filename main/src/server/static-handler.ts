import * as fs from 'fs'
import * as path from 'path'
import type { Server } from 'http'

/**
 * Attaches static file serving for packaged builds (`__dirname`), preserving
 * the exact MIME mapping and stream behavior expected by the host server (`ISS-02`).
 * @param server - HTTP server instance.
 */
export function attachStaticHandler (server: Server): void {
  server.addListener('request', (req, res) => {
    if (req.url?.startsWith('/config') || req.url?.startsWith('/uploads') || req.url?.startsWith('/proxy')) return

    const filePath = (req.url === '/') ? '/index.html' : req.url!
    switch (path.extname(filePath)) {
      case '.html': res.setHeader('content-type', 'text/html'); break
      case '.js': res.setHeader('content-type', 'text/javascript'); break
      case '.json': res.setHeader('content-type', 'application/json'); break
      case '.svg': res.setHeader('content-type', 'image/svg+xml'); break
    }

    fs.createReadStream(path.join(__dirname, filePath))
      .pipe(res)
  })
}
