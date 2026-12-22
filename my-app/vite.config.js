import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// `npm run dev` bilan birga json-server'ni (port 3001) avtomatik ishga tushiradi,
// shunda buyurtma berishda "server ishlamayapti" xatosi chiqmaydi.
function jsonServerPlugin() {
  let child = null
  let stopping = false

  const stop = () => {
    if (stopping) return
    stopping = true
    if (child && !child.killed) {
      child.kill()
      child = null
    }
  }

  return {
    name: 'avion-json-server',
    apply: 'serve',
    configureServer(server) {
      const dbPath = resolve('db.json')
      const examplePath = resolve('db.example.json')
      if (!existsSync(dbPath) && existsSync(examplePath)) {
        copyFileSync(examplePath, dbPath)
      }

      child = spawn(
        process.execPath,
        ['node_modules/json-server/lib/cli/bin.js', '--watch', 'db.json', '--port', '3001'],
        { stdio: 'inherit' },
      )

      child.on('error', (err) => {
        console.error('[json-server] ishga tushmadi:', err.message)
      })

      server.httpServer?.on('close', stop)
      process.on('exit', stop)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), jsonServerPlugin()],
})
