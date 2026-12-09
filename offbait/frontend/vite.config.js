import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The API is served from the same origin (proxied), so no CORS is needed anywhere.
const proxy = { '/api': 'http://127.0.0.1:8000', '/uploads': 'http://127.0.0.1:8000' }

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
})
