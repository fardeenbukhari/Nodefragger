import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Use relative paths for assets - works in any subdirectory
  base: './',

  server: {
    host: true, // Expose to local network
    port: 5173,
  },

  build: {
    // Ensure assets use relative paths
    assetsDir: 'assets',
    // Generate source maps for debugging
    sourcemap: true,
  }
})
