import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import type {} from 'vite-ssg'

/**
 * The landing site: the root of the domain, prerendered to plain HTML.
 *
 * It empties dist/, so it is built before the app, which then fills dist/app/.
 */
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [vue()],
  resolve: { dedupe: ['vue', 'vue-i18n'] },
  build: { outDir: '../dist', emptyOutDir: true },
  ssgOptions: { dirStyle: 'nested', beastiesOptions: false },
  // rei-kit imports its own styles; Node cannot, so Vite bundles it.
  ssr: { noExternal: ['rei-kit'] },
})
