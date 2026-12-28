<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import CompareSection from './CompareSection.vue'
import { computed, onMounted, onUnmounted, ref, useTemplateRef } from 'vue'

import TryButton from '../components/TryButton.vue'
import { useWords } from '../words'
import type { Pair } from '../words'

const { lang, t, yen } = useWords()

const QUESTIONS: { ask: Pair; answer: Pair }[] = [
  {
    ask: ['Gerçekten ücretsiz mi?', 'Is it really free?'],
    answer: [
      'Evet. Uygulama içi ödeme, kilitli özellik ya da deneme süresi yok. Kart da sorulmaz.',
      'Yes. No in-app purchases, no locked features, no trial, and it never asks for a card.',
    ],
  },
  {
    ask: ['Banka hesabıma bağlanır mı?', 'Does it connect to my bank?'],
    answer: [
      'Hayır. Kayıtları sen yazarsın. Kira ve maaş gibi sabitleri bir kez tanımlarsın, her ay onayına sunulur.',
      'No. You write the entries. Fixed ones such as rent and salary are set once and offered for your approval each month.',
    ],
  },
  {
    ask: ['Hesap açmam gerekiyor mu?', 'Do I need an account?'],
    answer: [
      'Evet, Google ya da e-posta ile. Defterin böylece telefonunda da bilgisayarında da aynı kalır.',
      'Yes, with Google or an email address, so that your ledger is the same on your phone and your computer.',
    ],
  },
  {
    ask: ['İnternet yokken çalışır mı?', 'Does it work offline?'],
    answer: [
      'Son gördüğün kayıtları okuyabilirsin, cihazında saklanır ve çıkış yapınca silinir. Eklemek ve düzeltmek için bağlantı gerekir.',
      'You can read the entries you last saw. They are kept on your device and removed when you sign out. Adding and correcting need a connection.',
    ],
  },
  {
    ask: ['Para birimini değiştirirsem ne olur?', 'What if I change the currency?'],
    answer: [
      'Yeni birim her yerde görünür ama eski tutarlar çevrilmez. Kakei kur bilgisi kullanmaz.',
      'The new currency shows everywhere, but old amounts are not converted. Kakei uses no exchange rates.',
    ],
  },
  {
    ask: ['Mağazada neden yok?', 'Why is it not in a store?'],
    answer: [
      'Kakei tarayıcıda açılan bir uygulama. Ana ekranına eklediğinde kendi simgesiyle, adres çubuğu olmadan açılır.',
      'Kakei is an app that opens in the browser. Add it to your Home Screen and it gets its own icon and opens without an address bar.',
    ],
  },
]

/** One category by month, in coins of ¥1.000: the sample year of the phones above. */
const PILES = [12, 11, 13, 12, 14, 13, 15, 14, 12, 11, 10, 8]
const TOTAL = PILES.reduce((sum, pile) => sum + pile, 0)
const LAST = TOTAL - PILES.at(-1)!

const months = computed(() =>
  PILES.map((_, month) =>
    new Intl.DateTimeFormat(lang.value === 'tr' ? 'tr-TR' : 'en-GB', { month: 'narrow' }).format(
      new Date(2026, month, 1),
    ),
  ),
)

const scene = useTemplateRef('scene')
const told = ref(false)
let coins: HTMLElement[] = []
let shown = 0

/** Eleven months fill, the twelfth follows on its own, and then the sentence. */
function follow() {
  if (!scene.value) return
  const box = scene.value.getBoundingClientRect()
  const way = box.height - innerHeight
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const share = still ? 1 : Math.min(1, Math.max(0, (-box.top + innerHeight * 0.25) / way))
  const target =
    share < 0.6
      ? Math.round((share / 0.58) * LAST)
      : LAST + Math.round(((share - 0.6) / 0.12) * (TOTAL - LAST))
  const goal = Math.min(share < 0.6 ? LAST : TOTAL, target)
  // A jump sets them down; only a few at a time fall.
  const falls = Math.abs(goal - shown) < 30
  for (; shown < goal; shown++) {
    coins[shown]?.classList.toggle('falls', falls)
    coins[shown]?.classList.add('on')
  }
  for (; shown > goal; shown--) coins[shown - 1]?.classList.remove('on')
  told.value = share > 0.78
}

onMounted(() => {
  coins = [...(scene.value?.querySelectorAll<HTMLElement>('.piles i') ?? [])]
  follow()
  addEventListener('scroll', follow, { passive: true })
  addEventListener('resize', follow)
})
onUnmounted(() => {
  removeEventListener('scroll', follow)
  removeEventListener('resize', follow)
})
</script>

<template>
  <section id="faq" class="sec faq" data-month>
    <div>
      <MonthTag :month="10" />
      <h2 class="rv">{{ t('Merak edilenler', 'Good questions') }}</h2>
    </div>
    <div class="rv faq__list" data-heap data-at="0.7">
      <details v-for="({ ask, answer }, index) in QUESTIONS" :key="index" name="faq">
        <summary>
          <span>{{ t(...ask) }}</span
          ><i aria-hidden="true"></i>
        </summary>
        <p>{{ t(...answer) }}</p>
      </details>
    </div>
  </section>
  <CompareSection />
  <div style="height: 110px"></div>

  <section ref="scene" class="finale" :class="{ 'is-told': told }">
    <div class="finale__in">
      <ol
        class="piles"
        role="img"
        :aria-label="
          t(
            'Bakkal gideri, on iki ay. Kasımda 10, aralıkta 8 para.',
            'Konbini spending over twelve months. 10 coins in November, 8 in December.',
          )
        "
      >
        <li v-for="(pile, month) in PILES" :key="month" :style="{ '--n': pile }">
          <i v-for="coin in pile" :key="coin"></i>
          <span v-if="month === 11" class="gone"></span>
          <em v-if="month > 9">{{ pile }}</em>
        </li>
      </ol>
      <div class="months" aria-hidden="true">
        <span v-for="(month, index) in months" :key="index">{{ month }}</span>
      </div>
      <p class="what">
        {{
          t(
            `Bakkal, 2026. Her para ${yen(1000)}, örnek veri.`,
            `Konbini, 2026. Each coin is ${yen(1000)}, sample data.`,
          )
        }}
      </p>
      <div class="told">
        <h2>
          {{ yen(10000) }} → {{ yen(8000) }}<br /><span>{{ t('%20 daha az.', '20% less.') }}</span>
        </h2>
        <p class="say">
          {{
            t(
              'Kakei’nin asıl işi bu cümle. Seninkini yazmaya bugün başla.',
              'This sentence is what Kakei is for. Start writing yours today.',
            )
          }}
        </p>
        <div class="row">
          <TryButton />
          <a class="btn btn--big" href="https://github.com/ramazandogna/kakei">{{
            t('Kaynak kodu ↗', 'Source code ↗')
          }}</a>
        </div>
      </div>
    </div>
  </section>
</template>
