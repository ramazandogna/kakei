<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import AppScreen from '../components/AppScreen.vue'
import PalettePicker from '../components/PalettePicker.vue'
import TwoLines from '../components/TwoLines.vue'
import { useWords } from '../words'

const { t } = useWords()
</script>

<template>
  <section id="colours" class="sec" data-month>
    <div class="hue hue--pick">
      <div>
        <MonthTag :month="4" />
        <TwoLines
          :first="t('Bir renge dokun,', 'Tap a colour,')"
          :second="t('hepsi değişsin.', 'everything follows.')"
        />
        <p class="say rv">
          {{
            t(
              'On palet, açık ve koyu. Bu sayfa, düşen paralar ve telefondaki Kakei o an birlikte boyanır.',
              'Ten palettes, light and dark. This page, the falling coins and the Kakei on the phone are repainted at once.',
            )
          }}
        </p>
        <PalettePicker />
      </div>
      <div class="phone" data-heap>
        <AppScreen
          name="insights"
          :label="t('Seçtiğin renklerle Kakei', 'Kakei in the colours you chose')"
        />
      </div>
    </div>
  </section>

  <section id="everywhere" class="sec mid" data-month>
    <MonthTag :month="5" />
    <TwoLines
      :first="t('Telefonda da bilgisayarda da', 'On your phone or computer,')"
      :second="t('aynı Kakei.', 'the same Kakei.')"
    />
    <p class="say rv">
      {{
        t(
          'Hangi ekranda açarsan aç aynı mobil kabuk, aynı dört sekme, aynı defter.',
          'Whichever screen you open it on: the same mobile shell, the same four tabs, the same ledger.',
        )
      }}
    </p>
    <div class="devs">
      <figure class="lap" data-heap data-at="0.2">
        <div>
          <div class="desk">
            <AppScreen name="month" :label="t('Kakei bilgisayarda', 'Kakei on a computer')" />
          </div>
        </div>
      </figure>
      <figure class="tab" data-heap data-at="0.4" data-high="60">
        <div class="desk">
          <AppScreen name="insights" :label="t('Kakei tablette', 'Kakei on a tablet')" />
        </div>
      </figure>
      <figure class="phone">
        <AppScreen name="ledger" :label="t('Kakei telefonda', 'Kakei on a phone')" />
      </figure>
    </div>
    <ul class="names">
      <li v-for="name in ['iPhone', 'Android', 'iPad', 'Mac', 'Windows']" :key="name">
        {{ name }}
      </li>
    </ul>
  </section>
</template>
