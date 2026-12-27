import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { makeIndexFilesPlugin } from './src/assets/vite-plugin-make-indexes'

function logMalformedRequestPath () {
  return {
    name: 'log-malformed-request-path',
    configureServer (server) {
      server.middlewares.use((req, res, next) => {
        const requestUrl = req.url ?? '/'
        try {
          decodeURI(new URL(requestUrl, 'http://localhost').pathname)
        } catch {
          const pathname = requestUrl.split('?', 1)[0]
          console.error(`[Vite] Malformed request path: ${JSON.stringify(pathname)}`)
          res.statusCode = 400
          res.end('Malformed request path')
          return
        }
        next()
      })
    }
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    target: 'esnext',
    assetsInlineLimit: 0
  },
  optimizeDeps: {
    esbuildOptions: { target: 'esnext' }
  },
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag === 'webview'
        }
      }
    }),
    logMalformedRequestPath(),
    makeIndexFilesPlugin()
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@ipc': path.resolve(__dirname, './src/../../ipc')
    }
  },
  server: {
    proxy: {
      '^/(config|uploads|proxy)': { target: 'http://127.0.0.1:8584' },
      '/events': { ws: true, target: 'http://127.0.0.1:8584' }
    }
  }
})
