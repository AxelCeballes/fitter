import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

function localApi() {
  return {
    name: 'fitter-local-api',
    config(_, { mode }) {
      const env = loadEnv(mode, process.cwd(), '')
      for (const [key, value] of Object.entries(env)) if (!(key in process.env)) process.env[key] = value
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        try {
          const pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname
          const route = pathname.replace(/^\/api\//, '').split('/').filter(Boolean)
          if (!route.length || route.some(part => !/^[a-zA-Z0-9_-]+$/.test(part))) return next()
          const apiRoot = resolve(process.cwd(), 'api')
          const filename = resolve(apiRoot, `${route.join('/')}.js`)
          if (!filename.startsWith(apiRoot + sep)) return next()
          const handlerModule = await import(`${pathToFileURL(filename).href}?dev=${Date.now()}`)
          const handler = handlerModule[req.method]
          if (!handler) { res.statusCode = 405; res.end('Method Not Allowed'); return }
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(key, value)
          const request = new Request(new URL(req.url, `http://${req.headers.host || 'localhost'}`), { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) })
          const response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          server.config.logger.error(`[fitter api] ${error.stack || error}`)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: process.env.NODE_ENV === 'development' ? error.message : 'Error interno del servidor.' }))
        }
      })
    },
  }
}

export default defineConfig({ plugins: [react(), localApi()] })
