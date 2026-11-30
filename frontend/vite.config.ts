import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // "@/components/ui/card" means "src/components/ui/card" (same alias as in tsconfig).
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  server: {
    // Forward API calls to Spring Boot, so the browser only ever talks to
    // this dev server (same origin, no CORS needed).
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  test: {
    environment: 'jsdom',
  },
})
