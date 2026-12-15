import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Keep API and upload requests same-origin while forwarding them to production.
const proxyTarget = 'https://offbait-production.up.railway.app'
const proxy = { '/api': proxyTarget, '/uploads': proxyTarget }

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
})
