<script setup lang="ts">
import AppScreen from '../components/AppScreen.vue'
import SiteIcon from '../components/SiteIcon.vue'
import TryButton from '../components/TryButton.vue'
import { useWords } from '../words'
import type { Pair } from '../words'

const { t } = useWords()

const JOBS: { icon: 'in' | 'out' | 'donut' | 'repeat'; colour: string; name: Pair; what: Pair }[] =
  [
    {
      icon: 'in',
      colour: 'in',
      name: ['Gelir', 'In'],
      what: ['Maaş, ek iş, geri ödeme', 'Salary, side work, refunds'],
    },
    {
      icon: 'out',
      colour: 'out',
      name: ['Gider', 'Out'],
      what: ['Tutarı yazman yeterli', 'The amount alone is enough'],
    },
    {
      icon: 'donut',
      colour: 'main',
      name: ['Nereye', 'Where'],
      what: ['Ay, kategori kategori önünde', 'Your month, category by category'],
    },
    {
      icon: 'repeat',
      colour: 'main',
      name: ['Her ay', 'Monthly'],
      what: ['Kira ve maaş hazır gelir', 'Rent and salary come ready'],
    },
  ]
</script>

<template>
  <section class="first" data-month>
    <div class="first__text">
      <p class="tag rv">
        {{
          t('Ücretsiz gelir ve gider defteri · Her cihazda', 'Free money tracker · On every device')
        }}
      </p>
      <h1 class="rv">
        {{ t('Para gider.', 'Money goes.') }}<br /><span>{{
          t('İzi kalır.', 'Its trail stays.')
        }}</span>
      </h1>
      <p class="say rv">
        {{
          t(
            'Kakei, Japoncada “ev hesabı” demek. Ne girdi, ne çıktı, nereye gitti: olduğu anda yaz. Ay sonunda Kakei neyin değiştiğini söylesin.',
            'Kakei means “household accounts” in Japanese. What came in, what went out, where it went: note it as it happens. At the end of the month, Kakei tells you what changed.',
          )
        }}
      </p>
      <div class="row rv">
        <TryButton />
        <a class="btn btn--big" href="#tour">
          <SiteIcon name="down" /><span>{{ t('Kakei’yle tanış', 'Meet Kakei') }}</span>
        </a>
      </div>
      <p class="facts rv">
        <span
          ><b>{{ t('0 ₺', 'Free') }}</b> {{ t('her şey dahil', 'with everything in it') }}</span
        ><i></i>
        <span>{{
          t(
            'Aşağı kaydır, bir yıl geçsin. Her bölüm bir ay.',
            'Scroll down and a year goes by. Every section is a month.',
          )
        }}</span>
      </p>
    </div>
    <div class="phone" data-heap data-high="120">
      <AppScreen name="month" :label="t('Kakei’nin Ay ekranı', 'The Month screen of Kakei')" />
    </div>
  </section>

  <ul class="jobs rv" aria-label="Kakei">
    <li v-for="{ icon, colour, name, what } in JOBS" :key="icon">
      <i :style="{ '--c': `var(--${colour})` }"><SiteIcon :name="icon" /></i>
      <div>
        <b>{{ t(...name) }}</b
        ><span>{{ t(...what) }}</span>
      </div>
    </li>
  </ul>
</template>
