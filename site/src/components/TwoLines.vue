<script setup lang="ts">
/** A heading's two lines, the second in colour. */
defineProps<{ first: string; second: string }>()
</script>

<template>
  <h2 class="rv">
    {{ first }}<br /><span>{{ second }}</span>
  </h2>
</template>
