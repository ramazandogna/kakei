/// <reference types="vite/client" />
import 'vue-router'

import type { Lang } from './words'

declare global {
  interface ImportMetaEnv {
    /** The site's own address, without a slash at the end. */
    readonly VITE_SITE_URL?: string
  }
}

declare module 'vue-router' {
  interface RouteMeta {
    lang?: Lang
  }
}
