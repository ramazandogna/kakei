<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import AppScreen from '../components/AppScreen.vue'
import TwoLines from '../components/TwoLines.vue'
import { useWords } from '../words'
import type { Pair } from '../words'

const { t } = useWords()

const STEPS: { name: Pair; what: Pair }[] = [
  {
    name: ['Bir kez tanımla', 'Set it once'],
    what: ['Tutar, kategori ve ayın günü', 'Amount, category and day of the month'],
  },
  {
    name: ['Ay başında hazır bulsun', 'Find it ready each month'],
    what: ['Ay ekranının en üstünde bekler', 'Waiting at the top of the Month screen'],
  },
  {
    name: ['Tek düğmeyle ekle', 'Add it all with one button'],
    what: ['Sen onaylamadan hiçbiri yazılmaz', 'Nothing is written until you say so'],
  },
]
</script>

<template>
  <section id="fixed" class="sec" data-month>
    <div class="hue">
      <div>
        <MonthTag :month="3" />
        <TwoLines
          :first="t('Kira her ay aynı.', 'Rent is the same each month.')"
          :second="t('Bir kez yaz.', 'Write it once.')"
        />
        <p class="say rv">
          {{
            t(
              'Maaş, kira, faturalar. Sabit kayıtların her ay hazır gelir.',
              'Salary, rent, bills. Your fixed entries come ready every month.',
            )
          }}
        </p>
        <ol class="steps rv">
          <li v-for="({ name, what }, index) in STEPS" :key="index">
            <i>{{ index + 1 }}</i
            ><b>{{ t(...name) }}</b
            ><span>{{ t(...what) }}</span>
          </li>
        </ol>
      </div>
      <div class="phone" data-heap>
        <AppScreen
          name="fixed"
          :label="t('Ocak ayının sabit kayıtları', 'The fixed entries of January')"
        />
      </div>
    </div>
  </section>
</template>
