import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

/**
 * Dev-only: resolve `/privacy` to `/privacy/` so the dev server matches the
 * production nginx rules (`location = /privacy`). Without this, Vite's SPA
 * fallback would serve the home page for the extension-less URL.
 */
function privacyTrailingSlash() {
  return {
    name: 'privacy-trailing-slash',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = req.url.split('?')
        if (path === '/privacy') {
          req.url = `/privacy/${query ? `?${query}` : ''}`
        }
        next()
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), privacyTrailingSlash()],
  build: {
    // No <link rel="modulepreload"> for dynamic imports: the Three.js stack
    // must not be fetched until the reduced-motion-gated `import()` runs.
    modulePreload: false,
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
      },
    },
  },
})
