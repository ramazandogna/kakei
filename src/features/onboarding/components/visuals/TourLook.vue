<script setup lang="ts">
import PalettePicker from '@/features/profile/components/PalettePicker.vue'
import ThemePicker from '@/features/profile/components/ThemePicker.vue'

/**
 * The two choices worth making on day one, applied as they are tapped: the
 * guide itself is the preview. Both stay in Settings afterwards.
 */
</script>

<template>
  <div class="flex w-full flex-col gap-3">
    <ThemePicker />
    <PalettePicker />
  </div>
</template>
