<script setup lang="ts">
const PATHS = {
  go: 'M5 12h14M13 6l6 6-6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  up: 'M12 19V5M6 11l6-6 6 6',
  back: 'M14.5 6 8.5 12l6 6',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  build: 'M5 12.5l4.5 4.5L19 7.5',
  quit: 'M6 6l12 12M18 6L6 18',
  scale: 'M5 19v-4M10 19v-7M15 19V9M20 19V5',
  bank: 'M4 9.5 12 5l8 4.5M5 10h14M7 10v7M12 10v7M17 10v7M4.5 19h15',
  bell: 'M6 16.5V11a6 6 0 0 1 9.5-4.9M18 10.5v6H6M4.5 16.5h15M10 19.5h4M4 4l16 16',
  in: 'M12 5v13M6.5 12.5 12 18l5.5-5.5',
  out: 'M12 19V6M6.5 11.5 12 6l5.5 5.5',
  donut: 'M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12zM15.5 3.5a8.5 8.5 0 0 1 5 5h-5z',
  repeat:
    'M5 11V9.5A2.5 2.5 0 0 1 7.5 7H18M15 4l3 3-3 3M19 13v1.5a2.5 2.5 0 0 1-2.5 2.5H6M9 20l-3-3 3-3',
  cloud: 'M8 18h9.5a4 4 0 0 0 1.6-7.7M16.6 8.6A5.5 5.5 0 0 0 7 9.7 4.2 4.2 0 0 0 8 18M4 4l16 16',
  note: 'M5 5h14v10l-4 4H5zM9 10h6M9 14h3',
  globe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9.5h17M3.5 14.5h17M12 3c-5 5.5-5 12.5 0 18M12 3c5 5.5 5 12.5 0 18',
  phone: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10.5 18h3',
  laptop: 'M5.5 5h13A1.5 1.5 0 0 1 20 6.5V16H4V6.5A1.5 1.5 0 0 1 5.5 5zM2.5 19h19',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
} as const

defineProps<{ name: keyof typeof PATHS }>()
</script>

<template>
  <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path :d="PATHS[name]" /></svg>
</template>
