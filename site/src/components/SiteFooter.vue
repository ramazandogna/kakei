<script setup lang="ts">
import { useWords } from '../words'

defineProps<{ home: string }>()
const { t } = useWords()
</script>

<template>
  <footer class="low">
    <span class="word">KAKEI</span>
    <span>
      <a href="https://github.com/ramazandogna/rei-kit">rei-kit</a>
      <a href="https://hibi-habit.vercel.app/">Hibi</a>
      <a href="https://github.com/ramazandogna/kakei">GitHub</a>
    </span>
    <a class="by" :href="home">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <g transform="translate(5 9) scale(.84)">
          <rect x="2" y="2" width="60" height="60" rx="14" fill="#c8342a" />
          <rect
            x="9"
            y="9"
            width="46"
            height="46"
            rx="8"
            fill="none"
            stroke="#f7f3ec"
            stroke-width="3"
          />
          <text
            x="32"
            y="44"
            text-anchor="middle"
            font-family="Georgia,serif"
            font-size="32"
            font-weight="700"
            fill="#f7f3ec"
          >
            R
          </text>
        </g>
        <rect
          x="24.5"
          y="2"
          width="15"
          height="12"
          rx="3.5"
          fill="#b52d21"
          stroke="#7d1a12"
          stroke-width=".8"
        />
      </svg>
      <span>{{ t('Yapan: Ramazan Doğan →', 'Made by Ramazan Doğan →') }}</span>
    </a>
  </footer>
</template>
