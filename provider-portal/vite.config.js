import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  // Forward /api requests to the backend (same one the citizen portal uses)
  const proxy = {
    '/api': {
      target: env.API_PROXY_TARGET || 'http://127.0.0.1:5000',
      changeOrigin: true,
    },
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: { proxy, fs: { allow: ['..'] } },
    preview: { proxy, allowedHosts: true },
  }
})
