import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward backend paths to Spring Boot, so the browser only ever talks to
    // this dev server (same origin, no CORS needed).
    proxy: {
      '/actuator': 'http://localhost:8080',
    },
  },
  test: {
    environment: 'jsdom',
  },
})
