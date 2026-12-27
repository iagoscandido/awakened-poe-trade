import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rendererUrl = 'http://127.0.0.1:5173'
const children = []
let shuttingDown = false

function startNpm (name, args, cwd) {
  const child = spawn('npm', args, {
    cwd,
    detached: process.platform !== 'win32',
    stdio: 'inherit'
  })
  const exit = new Promise(resolve => {
    child.once('error', error => resolve({ code: 1, error }))
    child.once('exit', (code, signal) => resolve({ code: code ?? 1, signal }))
  })

  const processInfo = { name, child, exit }
  children.push(processInfo)
  return processInfo
}

function stopChildren () {
  if (shuttingDown) return
  shuttingDown = true

  for (const { child } of children) {
    if (child.pid == null || child.exitCode != null) continue
    try {
      if (process.platform === 'win32') {
        child.kill('SIGTERM')
      } else {
        process.kill(-child.pid, 'SIGTERM')
      }
    } catch (error) {
      if (error.code !== 'ESRCH') {
        console.error(`Could not stop ${child.pid}: ${error.message}`)
      }
    }
  }
}

process.once('SIGINT', () => {
  process.exitCode = 130
  stopChildren()
})
process.once('SIGTERM', () => {
  process.exitCode = 143
  stopChildren()
})

async function waitForRenderer (renderer) {
  const deadline = Date.now() + 30000
  while (!shuttingDown && Date.now() < deadline) {
    if (renderer.child.pid == null || renderer.child.exitCode != null) {
      const result = await renderer.exit
      throw result.error ?? new Error(`Renderer exited with code ${result.code}`)
    }
    try {
      const response = await fetch(rendererUrl)
      await response.body?.cancel()
      if (response.ok) return
    } catch {
      // Vite is not listening yet.
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  if (!shuttingDown) {
    throw new Error(`Timed out waiting for Vite at ${rendererUrl}`)
  }
}

try {
  const renderer = startNpm(
    'renderer',
    ['--prefix', path.join(root, 'renderer'), 'run', 'dev', '--', '--host', '127.0.0.1', '--strictPort'],
    root
  )
  await waitForRenderer(renderer)
  if (shuttingDown) process.exitCode ??= 130

  if (!shuttingDown) {
    console.info('Vite is ready; starting Electron.')
    const main = startNpm('main', ['--prefix', path.join(root, 'main'), 'run', 'dev'], root)
    const result = await Promise.race([
      main.exit.then(result => ({ name: 'Electron', ...result })),
      renderer.exit.then(result => ({ name: 'renderer', ...result }))
    ])

    if (!shuttingDown) {
      if (result.error) {
        console.error(`${result.name} failed: ${result.error.message}`)
      } else if (result.name === 'renderer') {
        console.error(`Renderer exited unexpectedly with code ${result.code}`)
      }
      process.exitCode = result.name === 'renderer' ? 1 : result.code
    }
  }
} catch (error) {
  if (!shuttingDown) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
} finally {
  stopChildren()
  await Promise.all(children.map(({ exit }) => exit))
}
