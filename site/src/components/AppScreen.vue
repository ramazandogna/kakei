<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

import { useAppearance } from '../appearance'
import { loadScreens } from '../screens'
import type { ScreenName } from '../screens'
import { useWords } from '../words'

/**
 * A screen of the app, live: its own markup in a shadow root, so the palette and
 * the theme of this page repaint it at once.
 */
const { name, label } = defineProps<{ name: ScreenName; label: string }>()

const { lang } = useWords()
const { palette, dark } = useAppearance()
const box = useTemplateRef('box')
let sizes: ResizeObserver | undefined

onMounted(async () => {
  const screens = await loadScreens().catch(() => undefined)
  if (!screens || !box.value) return // the frame stays, empty

  const shade = box.value.attachShadow({ mode: 'open' })
  shade.adoptedStyleSheets = [screens.sheet]
  const app = document.createElement('div')
  shade.append(app)

  const dress = () => {
    app.className = dark.value ? 'snap dark' : 'snap'
    // Kakei's own colours are the app without the attribute, as in the app itself.
    if (palette.value === 'rei') delete app.dataset.palette
    else app.dataset.palette = palette.value
    for (const input of app.querySelectorAll<HTMLInputElement>('input[name=palette]')) {
      input.checked = input.value === palette.value
    }
  }

  watch(
    [lang, () => name],
    () => {
      app.innerHTML = screens.html(lang.value, name)
      dress()
    },
    { immediate: true },
  )
  watch([palette, dark], dress)

  sizes = new ResizeObserver(([entry]) => {
    if (entry) app.style.transform = `scale(${entry.contentRect.width / 390})`
  })
  sizes.observe(box.value)
})

onUnmounted(() => sizes?.disconnect())
</script>

<template>
  <div ref="box" class="screen" role="img" inert :aria-label="label"></div>
</template>
