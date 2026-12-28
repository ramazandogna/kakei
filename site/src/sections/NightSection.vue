<script setup lang="ts">
import MonthTag from '../components/MonthTag.vue'
import SiteIcon from '../components/SiteIcon.vue'
import TwoLines from '../components/TwoLines.vue'
import { useWords } from '../words'

const { t } = useWords()
</script>

<template>
  <section class="night">
    <div class="night__in">
      <div class="night__part" data-month>
        <MonthTag :month="6" />
        <p class="made rv">
          <b>rei-kit</b><span>{{ t('Vue 3 ve Tailwind 4', 'Vue 3 and Tailwind 4') }}</span>
        </p>
        <TwoLines
          :first="t('Kendi tasarım kitimle.', 'My own design kit.')"
          :second="t('Kendi elimle.', 'My own hands.')"
        />
        <p class="say rv">
          {{
            t(
              'Kakei’nin düğmeleri, sekmeleri ve renkleri rei-kit’ten gelir. Kardeşi Hibi de aynı kiti kullanır.',
              'Kakei’s buttons, tabs and colours come from rei-kit. So do those of its sibling, Hibi.',
            )
          }}
        </p>
        <ul class="tally rv">
          <li>
            <b data-heap data-at="0.5" data-high="60" data-from="150">105</b
            ><span>{{ t('erişilebilir bileşen', 'accessible components') }}</span>
          </li>
          <li>
            <b data-heap data-at="0.5" data-high="60" data-from="150">10</b
            ><span>{{ t('palet, açık ve koyu', 'palettes, light and dark') }}</span>
          </li>
          <li>
            <b data-heap data-at="0.5" data-high="60" data-from="150">4</b
            ><span>{{
              t('malzeme: sade, cam, brütal, yumuşak', 'materials: quiet, glass, brutal, soft')
            }}</span>
          </li>
        </ul>
        <a class="btn rv" href="https://github.com/ramazandogna/rei-kit">{{
          t('rei-kit’i gör ↗', 'See rei-kit ↗')
        }}</a>
      </div>
      <div class="night__part night__two" data-month>
        <div>
          <MonthTag :month="7" />
          <TwoLines
            :first="t('Defteri sen yazarsın.', 'You write the ledger.')"
            :second="t('Başka kimse değil.', 'Nobody else does.')"
          />
          <p class="say rv">
            {{
              t(
                'Kakei hesaplarını izlemez, senin yerine kayıt tutmaz. Açtığında ne yazdıysan onu görürsün.',
                'Kakei does not watch your accounts or keep entries for you. Open it, and you see what you wrote.',
              )
            }}
          </p>
        </div>
        <ul class="nots rv" data-heap data-at="0.5">
          <li>
            <SiteIcon name="bank" /><b>{{ t('Banka bağlantısı yok', 'No bank connection') }}</b
            ><span>{{
              t('Kart ya da hesap bilgisi istemez.', 'It never asks for a card or an account.')
            }}</span>
          </li>
          <li>
            <SiteIcon name="bell" /><b>{{ t('Bildirim yok', 'No notifications') }}</b
            ><span>{{
              t('Seni geri çağırmaz, sen açarsın.', 'It does not call you back. You open it.')
            }}</span>
          </li>
          <li>
            <SiteIcon name="repeat" /><b>{{
              t('Kendiliğinden kayıt yok', 'No automatic entries')
            }}</b
            ><span>{{
              t('Sabitler bile onayını bekler.', 'Even fixed ones wait for your yes.')
            }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
