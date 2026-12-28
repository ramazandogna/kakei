<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue'

import { useWords } from '../words'
import { YEAR } from '../year'

/** The year's balance. Every month that comes is a level: it counts, pops and rings. */
const { months, celebrate } = defineProps<{ months: number; celebrate: boolean }>()
const { t, lang, yen } = useWords()

const balance = computed(() => YEAR[months - 1]?.balance ?? 0)
const kept = computed(() => YEAR[months - 1]?.kept ?? 0)
const shown = ref(0)
/** Changes with each level, so that its marks are made anew and play again. */
const level = ref(0)
let frameId = 0

const name = computed(() =>
  months
    ? new Intl.DateTimeFormat(lang.value === 'tr' ? 'tr-TR' : 'en-GB', { month: 'long' }).format(
        new Date(2026, months - 1, 1),
      )
    : '2026',
)

watch(balance, (goal) => {
  cancelAnimationFrame(frameId)
  if (!celebrate) {
    shown.value = goal
    return
  }
  level.value++
  const from = shown.value
  const start = performance.now() + 900 // when the first coins have settled
  const count = (now: number) => {
    const share = Math.min(1, Math.max(0, (now - start) / 900))
    shown.value = Math.round((from + (goal - from) * (1 - (1 - share) ** 3)) / 100) * 100
    if (share < 1) frameId = requestAnimationFrame(count)
  }
  frameId = requestAnimationFrame(count)
})
onUnmounted(() => cancelAnimationFrame(frameId))
</script>

<template>
  <div class="balance" aria-hidden="true">
    <template v-if="level">
      <i :key="`r${level}`" class="balance__ring"></i>
      <span :key="`k${level}`" class="balance__kept">+{{ yen(kept) }}</span>
    </template>
    <svg :key="level" class="balance__coin" viewBox="0 0 48 48"><use href="#coin-big" /></svg>
    <span class="balance__text">
      <small>{{ name }}, {{ t('bakiye', 'balance') }}</small>
      <b>{{ yen(shown) }}</b>
      <span class="balance__year">
        <i v-for="month in 12" :key="month" :class="{ on: month <= months }"></i>
      </span>
    </span>
  </div>
</template>
