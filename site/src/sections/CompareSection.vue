<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import TwoLines from '../components/TwoLines.vue'
import { useWords } from '../words'
import type { Pair } from '../words'

const { t, yen } = useWords()

/** November and December of the sample year, the same figures as the phone shows. */
const MOVES: { name: Pair; from: number; to: number; percent: number }[] = [
  { name: ['Bakkal', 'Konbini'], from: 10000, to: 8000, percent: -20 },
  { name: ['Keyif', 'Fun'], from: 22500, to: 24000, percent: 7 },
  { name: ['Ulaşım', 'Transport'], from: 12400, to: 13200, percent: 6 },
]

const width = (amount: number) => `${(amount / 24000) * 100}%`
const change = (percent: number) =>
  percent < 0
    ? t(`%${-percent} daha az`, `${-percent}% less`)
    : t(`%${percent} daha fazla`, `${percent}% more`)
</script>

<template>
  <section id="compare" class="sec why" data-month>
    <div>
      <MonthTag :month="11" />
      <TwoLines
        :first="t('Toplam neredeyse aynı.', 'The total barely moved.')"
        :second="t('İçi değil.', 'What is inside did.')"
      />
      <p class="say rv">
        {{
          t(
            `Kasımda ${yen(240200)}, aralıkta ${yen(240000)}. Toplama bakınca bir şey olmamış. Kakei içine bakar ve hangi kategorinin ne kadar değiştiğini söyler.`,
            `${yen(240200)} in November, ${yen(240000)} in December. By the total, nothing happened. Kakei looks inside and tells you which category moved, and by how much.`,
          )
        }}
      </p>
    </div>
    <ul class="moves rv" data-heap data-at="0.6">
      <li
        v-for="{ name, from, to, percent } in MOVES"
        :key="from"
        :style="{ '--p': `var(--${percent < 0 ? 'in' : 'out'})` }"
      >
        <h3>{{ t(...name) }}</h3>
        <span class="pill" :class="{ 'is-more': percent > 0 }">{{ change(percent) }}</span>
        <div aria-hidden="true">
          <i :style="{ '--w': width(from) }"></i><i :style="{ '--w': width(to) }"></i>
        </div>
        <p>{{ yen(from) }} → {{ yen(to) }}</p>
      </li>
    </ul>
  </section>
</template>
