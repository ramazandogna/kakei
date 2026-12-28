<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import { computed, ref, useTemplateRef, watch } from 'vue'

import AppScreen from '../components/AppScreen.vue'
import GlassTabs from '../components/GlassTabs.vue'
import TwoLines from '../components/TwoLines.vue'
import type { ScreenName } from '../screens'
import { useWords } from '../words'
import type { Pair } from '../words'

const { t } = useWords()

const TOUR: { screen: ScreenName; tab: Pair; title: Pair; text: Pair }[] = [
  {
    screen: 'month',
    tab: ['Ay', 'Month'],
    title: ['Ay tek ekranda', 'The month on one screen'],
    text: [
      'Ne girdi, ne çıktı, ne kaldı ve para nereye gitti. Bir kategoriye dokun, kayıtları açılsın.',
      'What came in, what went out, what was left and where it went. Tap a category to open its entries.',
    ],
  },
  {
    screen: 'ledger',
    tab: ['Defter', 'Ledger'],
    title: ['Her kayıt, gün gün', 'Every entry, day by day'],
    text: [
      'Yerine, notuna, tarihine ya da kategorisine göre süz. Dokun, düzelt.',
      'Filter by place, note, date or category. Tap one to correct it.',
    ],
  },
  {
    screen: 'insights',
    tab: ['İçgörüler', 'Insights'],
    title: ['On iki ay yan yana', 'Twelve months, side by side'],
    text: [
      'Her ayın geliri ve gideri, gelirinin ne kadarının nereye gittiği ve elinde ne kaldığı.',
      'Each month’s income and spending, what share of your income went where, and what you kept.',
    ],
  },
  {
    screen: 'profile',
    tab: ['Profil', 'Profile'],
    title: ['Kategoriler senin', 'The categories are yours'],
    text: [
      'Adını değiştir, sırala, arşivle. Arşivlenen kategori eski kayıtlarında kalır.',
      'Rename, reorder or archive them. An archived category stays on your old entries.',
    ],
  },
]

const at = ref(0)
const shown = computed(() => TOUR[at.value]!)
const stage = useTemplateRef('stage')
// Chosen from the edge of the screen: bring what changed into sight.
watch(at, () => stage.value?.scrollIntoView({ block: 'nearest' }))
</script>

<template>
  <section id="tour" class="sec mid" data-month>
    <MonthTag :month="1" />
    <TwoLines
      :first="t('Tutarı yaz,', 'Type the amount,')"
      :second="t('ayını gör.', 'see your month.')"
    />
    <p class="say rv">
      {{
        t(
          'Dört sekme, hepsi bu. Aşağıdaki Kakei gerçek ekranların kendisi, içindeki veriler örnek.',
          'Four tabs and that is all. The Kakei below is the real interface, filled with sample data.',
        )
      }}
    </p>
    <div class="ledge ledge--stage" data-heap data-at="0.15" data-from="260"></div>
    <div class="ledge" data-heap data-at="0.85" data-from="260"></div>
    <div ref="stage" class="stage">
      <GlassTabs v-model="at" :labels="TOUR.map(({ tab }) => t(...tab))" />
      <div :key="shown.screen" class="phone is-new">
        <AppScreen :name="shown.screen" :label="t('Kakei’nin ekranı', 'A screen of Kakei')" />
      </div>
    </div>
    <div class="tour__say" aria-live="polite">
      <h3>{{ t(...shown.title) }}</h3>
      <p>{{ t(...shown.text) }}</p>
    </div>
  </section>
</template>
