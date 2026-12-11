import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-placeholder.svg'],
      workbox: {
        globIgnores: ['**/*.wasm'],
      },
      manifest: {
        name: 'My Pocket Brew',
        short_name: 'My Pocket Brew',
        description: 'Catatan kalibrasi espresso, resep manual brew, dan koleksi biji kopi 100% offline.',
        theme_color: '#7A4A2E',
        background_color: '#F4F5F7',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'icon-placeholder.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/@phosphor-icons')) {
            return 'vendor-icons'
          }
          if (id.includes('node_modules/dexie')) {
            return 'vendor-db'
          }
        },
      },
    },
  },
})
