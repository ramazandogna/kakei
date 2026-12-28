<script setup lang="ts">
import { computed } from 'vue'

import { useWords } from '../words'
import { YEAR } from '../year'

/** Which month of the sample year a section is, and what came in and went out. */
const { month } = defineProps<{ month: number }>()
const { t, lang, yen } = useWords()

const name = computed(() =>
  new Intl.DateTimeFormat(lang.value === 'tr' ? 'tr-TR' : 'en-GB', { month: 'long' }).format(
    new Date(2026, month, 1),
  ),
)
</script>

<template>
  <p class="month rv">
    <b>{{ name }}</b>
    <span class="pill" :aria-label="t('Gelir', 'In')">+{{ yen(YEAR[month]!.income) }}</span>
    <span class="pill is-more" :aria-label="t('Gider', 'Out')">−{{ yen(YEAR[month]!.spent) }}</span>
  </p>
</template>
