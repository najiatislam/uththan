import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  base: '/uththan/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'উত্থান — Uththan',
        short_name: 'উত্থান',
        description: 'দলিত সম্প্রদায়ের জন্য শিক্ষা, অধিকার ও সুরক্ষা',
        theme_color: '#1A6B4A',
        background_color: '#F8F5F0',
        display: 'standalone',
        start_url: '/uththan/',
        lang: 'bn',
        icons: [
          { src: '/uththan/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/uththan/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/uththan-api\.onrender\.com\/api\//,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
        ],
      },
    }),
  ],
});
