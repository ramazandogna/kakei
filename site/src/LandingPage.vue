<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'

import { startAppearance, useAppearance } from './appearance'
import BalancePill from './components/BalancePill.vue'
import LogoSource from './components/LogoSource.vue'
import SiteBar from './components/SiteBar.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteIcon from './components/SiteIcon.vue'
import { startHeaps } from './heaps'
import { startRail } from './rail'
import FeaturesSection from './sections/FeaturesSection.vue'
import FixedSection from './sections/FixedSection.vue'
import FinaleSection from './sections/FinaleSection.vue'
import FreeSection from './sections/FreeSection.vue'
import HeroSection from './sections/HeroSection.vue'
import LooksSection from './sections/LooksSection.vue'
import NightSection from './sections/NightSection.vue'
import TourSection from './sections/TourSection.vue'
import { useWords } from './words'

/** Search engines and link previews want whole addresses. */
const SITE = (import.meta.env.VITE_SITE_URL || 'https://kakei-money.vercel.app').replace(/\/$/, '')

const { lang, t, yen } = useWords()
const { dark } = useAppearance()

const title = computed(() =>
  t('Kakei: ücretsiz gelir ve gider defteri', 'Kakei: free income and expense ledger'),
)
const description = computed(() =>
  t(
    'Ne girdi, ne çıktı, nereye gitti: olduğu anda yaz. Ay sonunda Kakei geçen aya göre neyin değiştiğini söyler. Ücretsiz, her cihazda.',
    'Write down what came in, what went out and where it went. At the end of the month Kakei tells you what changed since the last. Free, on every device.',
  ),
)
const address = computed(() => (lang.value === 'tr' ? `${SITE}/` : `${SITE}/en`))
const card = computed(() => `${SITE}/${lang.value === 'tr' ? 'og.png' : 'og-en.png'}`)

useHead({
  htmlAttrs: { lang },
  title,
  meta: [
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'Kakei' },
    { property: 'og:locale', content: () => t('tr_TR', 'en_US') },
    { property: 'og:url', content: address },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: card },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'theme-color', content: () => (dark.value ? '#061518' : '#f1f7f3') },
  ],
  link: [
    { rel: 'canonical', href: address },
    { rel: 'alternate', hreflang: 'tr', href: `${SITE}/` },
    { rel: 'alternate', hreflang: 'en', href: `${SITE}/en` },
    { rel: 'alternate', hreflang: 'x-default', href: `${SITE}/` },
  ],
})

/** ramazandogna.com, in the language and theme of this page. */
const home = computed(
  () => `https://ramazandogna.com/${t('tr/?', '?lang=en&')}theme=${dark.value ? 'dark' : 'light'}`,
)

const page = useTemplateRef('page')
const roll = useTemplateRef('roll')
const months = ref(0)
const celebrate = ref(false)
const deep = ref(false)

const onScroll = () => (deep.value = scrollY > innerHeight * 0.7)
const onPointer = (event: PointerEvent) => {
  const look = `${((event.clientX / innerWidth) * 100).toFixed(1)}%`
  document.documentElement.style.setProperty('--look', look)
}
const toTop = () => scrollTo({ top: 0 })

let stopHeaps: (() => void) | undefined
let stopRail: (() => void) | undefined
let seen: IntersectionObserver | undefined

onMounted(() => {
  startAppearance()

  if (page.value && roll.value) {
    stopRail = startRail(page.value, roll.value)
    stopHeaps = startHeaps(
      page.value,
      (count, joy) => {
        celebrate.value = joy
        months.value = count
      },
      yen,
    )
  }
  seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        target.classList.add('in')
        seen?.unobserve(target)
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  for (const element of document.querySelectorAll('.rv')) seen.observe(element)

  onScroll()
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('pointermove', onPointer, { passive: true })
})

onUnmounted(() => {
  stopHeaps?.()
  stopRail?.()
  seen?.disconnect()
  removeEventListener('scroll', onScroll)
  removeEventListener('pointermove', onPointer)
})
</script>

<template>
  <LogoSource />
  <div class="air" aria-hidden="true"></div>
  <SiteBar :home="home" />
  <div id="page" ref="page">
    <div id="roll" ref="roll" aria-hidden="true">
      <svg viewBox="0 0 48 48"><use href="#coin-big" /></svg>
    </div>
    <main id="top">
      <HeroSection />
      <TourSection />
      <FeaturesSection />
      <FixedSection />
      <LooksSection />
      <NightSection />
      <FreeSection />
      <FinaleSection />
    </main>
    <SiteFooter :home="home" />
  </div>
  <BalancePill :months="months" :celebrate="celebrate" />
  <button
    class="up"
    :class="{ 'is-shown': deep }"
    type="button"
    :aria-label="t('Yukarı çık', 'Back to top')"
    @click="toTop"
  >
    <SiteIcon name="up" />
  </button>
</template>
