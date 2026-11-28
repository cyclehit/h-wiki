import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

function redirectMissingBaseSlash(): Plugin {
  const redirect: Connect.NextHandleFunction = (request, response, next) => {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost')
    if (requestUrl.pathname === '/h-wiki') {
      response.writeHead(308, { Location: `/h-wiki/${requestUrl.search}` })
      response.end()
      return
    }
    next()
  }

  return {
    name: 'redirect-missing-base-slash',
    configureServer(server) {
      server.middlewares.use(redirect)
    },
    configurePreviewServer(server) {
      server.middlewares.use(redirect)
    },
  }
}

export default defineConfig({
  plugins: [react(), redirectMissingBaseSlash()],
  base: '/h-wiki/',
})
