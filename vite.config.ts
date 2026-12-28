import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { assertPublishableKey } from './src/shared/lib/api-key.ts'

// https://vite.dev/config/
export default defineConfig({
  // The app lives under /app/. The root of the domain belongs to the landing
  // site, so nothing here may assume it is served from "/".
  base: '/app/',
  plugins: [
    /**
     * Refuse to build a bundle that carries a secret key.
     *
     * `VITE_` variables are inlined at build time, so the wrong one in the
     * dashboard becomes a public file on the next deploy — the app builds
     * clean, deploys clean, and the only sign is in the JavaScript. This
     * happened once. It fails the build now, which is the last point at which
     * it can still be caught for free.
     */
    {
      name: 'kakei:refuse-secret-key',
      // 'pre' so it runs before anything else has spent time on the bundle.
      enforce: 'pre',
      config: () => {
        const key = process.env['VITE_SUPABASE_ANON_KEY'] ?? ''
        if (key) assertPublishableKey(key, 'the build')

        return null
      },
    },
    /**
     * Absolute URLs for the social card.
     *
     * Open Graph asks for absolute URLs, but the app never hardcodes its own
     * origin anywhere else -- auth uses `window.location` -- so the
     * origin arrives as build-time configuration, and an unset variable
     * degrades to a root-relative path rather than leaving a broken
     * placeholder in the markup.
     */
    {
      name: 'kakei:site-url',
      transformIndexHtml: (html: string) =>
        html.replaceAll('%SITE_URL%', (process.env['VITE_SITE_URL'] ?? '').replace(/\/$/, '')),
    },
    vue(),
    vueDevTools(),
    tailwindcss(),
    VitePWA({
      // 'prompt', not 'autoUpdate': swapping the app out from under someone
      // mid-entry is how you lose the transaction they were typing.
      registerType: 'prompt',
      // generateSW rather than injectManifest: this app has no push handler and
      // nothing else a hand-written worker would be for. Hibi needs one; Kakei
      // would only be maintaining a copy of what Workbox already emits.
      strategies: 'generateSW',
      includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        // The identity every copy installed before the move already has. Without
        // it the browser derives one from start_url and treats this as a new app.
        id: '/',
        name: 'Kakei — money tracker',
        short_name: 'Kakei',
        description: 'What came in, what went out, and where it went.',
        lang: 'en',
        theme_color: '#12544F',
        background_color: '#F1F7F3',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/app/',
        scope: '/app/',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // The social card is for crawlers; no one running the app ever requests
        // it, so precaching it would cost every install its weight for nothing.
        globIgnores: ['**/og.png'],
        // Every route is client-side, so a cold navigation to /ledger must be
        // answered with the shell -- the same rule vercel.json applies on the
        // server.
        navigateFallback: 'index.html',
      },
      devOptions: {
        // Off by default: a service worker in dev caches the very files you are
        // editing. Flip it on deliberately when testing install behaviour.
        enabled: false,
      },
    }),
  ],
  resolve: {
    // A linked package resolves its own copy of these, which gives the app two
    // Vue runtimes: composables stop sharing state and the types stop matching.
    // Harmless once rei-kit is installed from the registry, essential while it
    // is linked for development.
    dedupe: ['vue', 'vue-i18n', 'vue-router'],
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },

      // Supabase ships as an umbrella package. These three are never called by
      // this app, and emptying them takes 106 kB (25 kB gzip) off the critical
      // path. See build/supabase-unused.js for why it is done this way.
      ...['realtime-js', 'storage-js', 'functions-js'].map((name) => ({
        find: `@supabase/${name}`,
        replacement: fileURLToPath(new URL('./build/supabase-unused.js', import.meta.url)),
      })),
    ],
  },
  /**
   * vue-i18n ships its esm-bundler build expecting the host to resolve these.
   * Undefined, the bundler keeps the legacy Options API, the full install path
   * and the devtools hooks — none of which this app uses, all of which it was
   * paying for.
   */
  define: {
    __VUE_I18N_FULL_INSTALL__: false,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  build: {
    // dist/ is the whole site; the app is one folder of it.
    outDir: 'dist/app',
    rollupOptions: {
      output: {
        /**
         * Split the vendors by package family.
         *
         * Without this Rollup merges supabase-js, Vue and vue-i18n into one
         * file named after whichever module it happened to pick first, so
         * changing a Turkish string invalidates the same cache entry as the
         * Supabase SDK. This does not make the first load smaller; it makes the
         * second one only re-fetch what actually changed.
         */
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined

          if (id.includes('@supabase')) return 'vendor-supabase'
          if (id.includes('@tanstack')) return 'vendor-query'
          if (id.includes('vue-i18n') || id.includes('@intlify')) return 'vendor-i18n'
          if (id.includes('/vue/') || id.includes('vue-router') || id.includes('/pinia/')) {
            return 'vendor-vue'
          }

          return undefined
        },
      },
    },
  },
})
