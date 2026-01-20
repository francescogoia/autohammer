import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',         // Allow external access (Docker)
    port: 5173,
    watch: {
      usePolling: true,      // Enable polling for Docker volumes
    },
    // TODO: Configure proxy to backend API
  },
})


