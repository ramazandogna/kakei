import { ViteSSG } from 'vite-ssg'
import { RouterView } from 'vue-router'

import LandingPage from './LandingPage.vue'
import './site.css'
import './kakei.css'

/** One page in two languages, each at its own address so both can be found. */
export const createApp = ViteSSG(
  RouterView,
  {
    routes: [
      { path: '/', component: LandingPage, meta: { lang: 'tr' } },
      { path: '/en', component: LandingPage, meta: { lang: 'en' } },
    ],
  },
  undefined,
  { hydration: true },
)
