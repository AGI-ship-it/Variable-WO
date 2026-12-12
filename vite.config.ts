import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Runs the Copilot API (server/copilot.ts) inside the dev server at POST /api/copilot,
 * the same route the Vercel function (api/copilot.ts) serves in production.
 */
function copilotApi(): Plugin {
  return {
    name: 'copilot-api',
    configureServer(server) {
      server.middlewares.use('/api/copilot', async (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return }
        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        let status = 400
        let json: unknown = { ok: false, error: 'Copilot got a request it could not read.' }
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          const mod = await server.ssrLoadModule('/server/copilot.ts') as typeof import('./server/copilot.js')
          ;({ status, json } = await mod.handleCopilot(body))
        } catch (e) {
          if (!(e instanceof SyntaxError)) { console.error('[copilot]', e); status = 500; json = { ok: false, error: 'Copilot could not answer this time. Try again.' } }
        }
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(json))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make ANTHROPIC_API_KEY from .env.local visible to the dev-server Copilot (never to the browser).
  const env = loadEnv(mode, process.cwd(), '')
  if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY
  if (env.COPILOT_MODE && !process.env.COPILOT_MODE) process.env.COPILOT_MODE = env.COPILOT_MODE
  return { plugins: [react(), copilotApi()] }
})
