import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: { __IS_LIVE__: process.env.VERCEL_ENV === 'production' },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{html,js,css,json,png,svg,woff2}'],
        globIgnores: ['sw-*.js'],
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        importScripts: ['/sw-legacy-caches.js'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['{src,scripts}/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
