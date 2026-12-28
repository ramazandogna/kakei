<script setup lang="ts">
import { onMounted, onUnmounted, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'

import { useAppearance } from '../appearance'
import { LANG_KEY, useWords } from '../words'
import type { Lang } from '../words'
import LogoMark from './LogoMark.vue'
import PalettePicker from './PalettePicker.vue'
import SiteIcon from './SiteIcon.vue'
import TryButton from './TryButton.vue'

defineProps<{ home: string }>()

const { lang, t } = useWords()
const { dark, toggleTheme } = useAppearance()
const router = useRouter()

const open = ref(false)
const pick = useTemplateRef('pick')
const opener = useTemplateRef('opener')

function speak(event: Event) {
  const next = (event.target as HTMLSelectElement).value as Lang
  try {
    localStorage.setItem(LANG_KEY, next)
  } catch {
    /* storage blocked: the address still says which language it is */
  }
  void router.push(next === 'en' ? '/en' : '/')
}

function onPointer(event: PointerEvent) {
  if (!pick.value?.contains(event.target as Node)) open.value = false
}

function onKey(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  opener.value?.focus()
}

onMounted(() => {
  addEventListener('pointerdown', onPointer)
  addEventListener('keydown', onKey)
})
onUnmounted(() => {
  removeEventListener('pointerdown', onPointer)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <header class="top">
    <a class="from" :href="home" title="Ramazan Doğan" aria-label="Ramazan Doğan">
      <SiteIcon name="back" /><span>Ramazan Doğan</span>
    </a>
    <a class="brand" href="#top" aria-label="Kakei">
      <LogoMark /><span class="word">KAKEI</span>
    </a>
    <nav aria-label="Kakei">
      <a href="#tour">{{ t('Tur', 'Tour') }}</a>
      <a href="#features">{{ t('Neler yapar', 'What it does') }}</a>
      <a href="#colours">{{ t('Renkler', 'Colours') }}</a>
      <a href="#free">{{ t('Ücretsiz', 'Free') }}</a>
      <a href="#faq">{{ t('Sorular', 'Questions') }}</a>
    </nav>
    <div class="top__end">
      <label class="lang">
        <SiteIcon name="globe" />
        <select :value="lang" aria-label="Dil / Language" @change="speak">
          <option value="tr" lang="tr">Türkçe</option>
          <option value="en" lang="en">English</option>
        </select>
      </label>
      <div ref="pick" class="pick">
        <button
          ref="opener"
          class="mode"
          type="button"
          aria-controls="palette-menu"
          :aria-expanded="open"
          :aria-label="t('Renk paleti', 'Colour palette')"
          :title="t('Renk paleti', 'Colour palette')"
          @click="open = !open"
        >
          <span class="four">
            <b style="background: var(--main)"></b><b style="background: var(--in)"></b>
            <b style="background: var(--out)"></b><b style="background: var(--color-warning)"></b>
          </span>
        </button>
        <div v-show="open" id="palette-menu" class="drop"><PalettePicker /></div>
      </div>
      <button
        class="mode"
        type="button"
        :aria-label="dark ? t('Açık tema', 'Light theme') : t('Koyu tema', 'Dark theme')"
        :title="dark ? t('Açık tema', 'Light theme') : t('Koyu tema', 'Dark theme')"
        @click="toggleTheme"
      >
        <SiteIcon :name="dark ? 'sun' : 'moon'" />
      </button>
      <TryButton size="small" />
    </div>
  </header>
</template>
