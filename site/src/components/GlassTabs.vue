<script setup lang="ts">
/** Buttons in a pill, with a glass marker that springs to the chosen one. */
defineProps<{ labels: readonly string[] }>()
const chosen = defineModel<number>({ required: true })
</script>

<template>
  <div class="tabs" :style="{ '--n': labels.length, '--at': chosen }">
    <button
      v-for="(label, index) in labels"
      :key="index"
      type="button"
      :aria-pressed="index === chosen"
      @click="chosen = index"
    >
      {{ label }}
    </button>
  </div>
</template>
