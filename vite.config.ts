/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/exam-prep/',
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely: keep them in their own file so a content or
        // app update doesn't make returning students download them again.
        advancedChunks: {
          groups: [{ name: 'vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ }],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'sprint · MCQ practice',
        short_name: 'sprint',
        description: 'MCQ practice for college exams, with explanations and mock tests.',
        theme_color: '#0a0b14',
        background_color: '#0a0b14',
        display: 'standalone',
        start_url: '/exam-prep/',
        scope: '/exam-prep/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/quiz\.html/],
        runtimeCaching: [
          {
            // Question files: show the saved copy at once, fetch the latest in the background.
            urlPattern: ({ url }) => url.pathname.startsWith('/exam-prep/subjects/') || url.pathname === '/exam-prep/site.json',
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'questions' },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
});
