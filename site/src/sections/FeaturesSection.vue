<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import { ref } from 'vue'

import GlassTabs from '../components/GlassTabs.vue'
import SiteIcon from '../components/SiteIcon.vue'
import { useWords } from '../words'
import type { Pair } from '../words'

const { t, yen } = useWords()
const mark = ref(0)

/** The last days of the sample December, as the Ledger shows them. */
const BOOK: { place: Pair; amount: number; want: boolean }[] = [
  { place: ['Köşe bakkal', 'Corner konbini'], amount: 960, want: true },
  { place: ['Mahalle marketi', 'Supermarket'], amount: 8420, want: false },
  { place: ['Tren', 'Train'], amount: 1840, want: false },
  { place: ['Sinema', 'Cinema'], amount: 5200, want: true },
]

const TREE: { name: Pair; tone: string; child?: boolean }[] = [
  { name: ['Yeme içme', 'Food'], tone: '#b5613a' },
  { name: ['Market', 'Groceries'], tone: '#b5613a', child: true },
  { name: ['Dışarıda', 'Eating out'], tone: '#b5613a', child: true },
]
</script>

<template>
  <section id="features" class="sec" data-month>
    <MonthTag :month="2" />
    <h2 class="rv">
      {{
        t('Yazması kolay olmayan defter tutulmaz.', 'You only keep a ledger that is easy to keep.')
      }}
    </h2>
    <p class="say rv">
      {{
        t(
          'Kakei senden bir tek tutarı ister. Gerisini istersen o an, istersen akşam eklersin.',
          'Kakei asks for the amount and nothing else. Add the rest right away, or in the evening.',
        )
      }}
    </p>
    <div class="cells" data-body>
      <article class="cell rv cell--wide cell--glass">
        <div class="run run--money">
          <b>{{ yen(960) }}</b
          ><small>{{ t('Tutar yazıldı, kayıt tamam.', 'Amount typed, entry done.') }}</small>
        </div>
        <div>
          <h3>{{ t('Tutar yeter', 'The amount is enough') }}</h3>
          <p>
            {{
              t(
                'Kategori, yer, not ve tarih isteğe bağlı. Boş bıraktığını Defter’den tamamlarsın.',
                'Category, place, note and date are optional. Fill in what you skipped from the Ledger.',
              )
            }}
          </p>
        </div>
      </article>
      <article class="cell rv cell--wide cell--list" data-heap data-at="0.7">
        <div>
          <GlassTabs
            v-model="mark"
            :labels="[t('Hepsi', 'All'), t('İhtiyaç', 'Need'), t('İstek', 'Want')]"
          />
          <ul class="book">
            <li
              v-for="{ place, amount, want } in BOOK"
              :key="amount"
              :class="{ 'is-away': mark && (mark === 2) !== want }"
            >
              {{ t(...place) }}<b>−{{ yen(amount) }}</b>
              <span class="pill" :class="{ 'is-want': want }">{{
                want ? t('İstek', 'Want') : t('İhtiyaç', 'Need')
              }}</span>
            </li>
          </ul>
        </div>
        <div>
          <h3>{{ t('İhtiyaç mıydı, istek mi?', 'Did you need it, or want it?') }}</h3>
          <p>
            {{
              t(
                'Gidere tek dokunuşla işaret koy, sonra yalnız istekleri süz. İstemezsen boş bırak.',
                'Mark an expense with one tap, then look at only the wants. Or leave it blank.',
              )
            }}
          </p>
        </div>
      </article>
      <article class="cell rv">
        <ul class="tree" aria-hidden="true">
          <li
            v-for="{ name, tone, child } in TREE"
            :key="name[1]"
            :class="{ 'is-child': child }"
            :style="{ '--tone': tone }"
          >
            <i></i>{{ t(...name) }}
          </li>
        </ul>
        <div>
          <h3>{{ t('Kendi kategorilerin', 'Your own categories') }}</h3>
          <p>
            {{
              t(
                'Birini diğerinin altına koy. Ay ekranı üsttekini toplar, Defter alttakini gösterir.',
                'Put one under another. The Month adds up the heading, the Ledger shows the detail.',
              )
            }}
          </p>
        </div>
      </article>
      <article class="cell rv">
        <div class="signs" aria-hidden="true">
          <b v-for="sign in ['¥', '₺', '€', '$', '£']" :key="sign">{{ sign }}</b>
        </div>
        <div>
          <h3>{{ t('Beş para birimi, dört dil', 'Five currencies, four languages') }}</h3>
          <p>
            {{
              t(
                'Tutarlar her dilin kendi yazımıyla görünür. Türkçede ¥10.000, İngilizcede ¥10,000.',
                'Amounts are written the way each language writes them: ¥10,000 in English, ¥10.000 in Turkish.',
              )
            }}
          </p>
        </div>
      </article>
      <article class="cell rv">
        <div class="away" aria-hidden="true">
          <SiteIcon name="cloud" /><span>{{ t('Çevrimdışı', 'Offline') }}</span>
        </div>
        <div>
          <h3>{{ t('Bağlantı yokken oku', 'Readable offline') }}</h3>
          <p>
            {{
              t(
                'Son gördüğün kayıtlar açılır, çıkış yapınca cihazından silinir. Yeni kayıt için bağlantı gerekir.',
                'The entries you last saw still open, and signing out removes them from the device. Adding one needs a connection.',
              )
            }}
          </p>
        </div>
      </article>
    </div>
  </section>
</template>
