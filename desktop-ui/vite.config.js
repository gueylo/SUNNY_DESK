import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api/deezer': {
        target: 'https://api.deezer.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/deezer/, '')
      },
      '/api/listenfree': {
        target: 'https://backend.listenfree.in',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/listenfree/, '')
      }
    }
  }
})
