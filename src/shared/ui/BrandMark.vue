<script setup lang="ts">
/**
 * Kakei's mark: a coin with a hole on a glass square, a fifth of it lifted out.
 * The coin is also the month's donut. The same drawing as the landing site and
 * the icon on the Home Screen, in the colours of the chosen palette.
 */
const { size = 'md' } = defineProps<{ size?: 'md' | 'lg' }>()
</script>

<template>
  <span
    class="inline-flex items-center"
    :class="size === 'lg' ? 'flex-col gap-3' : 'flex-row gap-2.5'"
  >
    <svg
      viewBox="5 7 90 90"
      aria-hidden="true"
      class="flex-none"
      :class="size === 'lg' ? 'size-18' : 'size-9'"
    >
      <defs>
        <radialGradient :id="`brand-tile-${size}`" cx=".32" cy=".2" r=".95">
          <stop class="tile-high" />
          <stop class="tile-middle" offset=".45" />
          <stop class="tile-low" offset="1" />
        </radialGradient>
      </defs>
      <path
        d="M33 8H67C85 8 94 17 94 35V69C94 87 85 96 67 96H33C15 96 6 87 6 69V35C6 17 15 8 33 8z"
        :fill="`url(#brand-tile-${size})`"
      />
      <path
        class="tile-sheen"
        d="M12 66C13 84 20 91.5 37 91.5H63C80 91.5 87 84 88 66C84 79 77 84.5 62 84.5H38C23 84.5 16 79 12 66z"
      />
      <g fill="none" stroke-width="15" pathLength="100">
        <circle
          cx="49"
          cy="56"
          r="19"
          stroke="#fff"
          pathLength="100"
          stroke-dasharray="80 20"
          stroke-dashoffset="-20"
          transform="rotate(-90 49 56)"
        />
        <circle
          class="tile-slice"
          cx="52.6"
          cy="51"
          r="19"
          pathLength="100"
          stroke-dasharray="20 80"
          transform="rotate(-90 52.6 51)"
        />
      </g>
      <path
        d="M13.5 45V37C13.5 23 20 15.5 35 15"
        fill="none"
        stroke="#fff"
        stroke-width="4.5"
        stroke-linecap="round"
        opacity=".82"
      />
    </svg>

    <!-- The tracking after the last letter would push the centred word left. -->
    <span
      class="brand-gradient bg-clip-text leading-none font-bold tracking-[0.17em] text-transparent"
      :class="size === 'lg' ? '-mr-[0.17em] text-2xl' : 'text-lg'"
      aria-hidden="true"
      >KAKEI</span
    >
    <span class="sr-only">Kakei</span>
  </span>
</template>

<style scoped>
.tile-high {
  stop-color: color-mix(in oklab, var(--color-primary) 72%, #fff);
}
.tile-middle {
  stop-color: color-mix(in oklab, var(--color-primary) 88%, #020817);
}
.tile-low {
  stop-color: color-mix(in oklab, var(--color-primary) 46%, #020817);
}
.tile-sheen {
  fill: color-mix(in oklab, var(--color-primary) 58%, #fff);
  opacity: 0.5;
}
.tile-slice {
  stroke: color-mix(in oklab, var(--color-positive) 62%, #fff);
}

/* Palettes are lighter at night; the glass stays deep, so the white shows on it. */
.dark .tile-high {
  stop-color: var(--color-primary);
}
.dark .tile-middle {
  stop-color: color-mix(in oklab, var(--color-primary) 58%, #020817);
}
.dark .tile-low {
  stop-color: color-mix(in oklab, var(--color-primary) 30%, #020817);
}
</style>
