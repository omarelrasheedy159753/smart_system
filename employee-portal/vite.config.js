import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const proxy = { '/api': { target: env.API_PROXY_TARGET || 'http://127.0.0.1:5000', changeOrigin: true } }
  return {
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: { port: 5177, strictPort: true, proxy, fs: { allow: ['..'] } },
  preview: { proxy, allowedHosts: true },
  }
})
