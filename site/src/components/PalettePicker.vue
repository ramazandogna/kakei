<script setup lang="ts">
import { useId } from 'vue'

import { SWATCHES, useAppearance } from '../appearance'
import { useWords } from '../words'

const { t } = useWords()
const { palette, choosePalette } = useAppearance()
const group = useId()
</script>

<template>
  <fieldset class="pals" :aria-label="t('Renk paleti', 'Colour palette')">
    <label v-for="{ name, label, colours } in SWATCHES" :key="name">
      <input
        type="radio"
        :name="group"
        :value="name"
        :checked="palette === name"
        @change="choosePalette(name)"
      />
      <i><b v-for="colour in colours" :key="colour" :style="{ background: colour }"></b></i>
      {{ label }}
    </label>
  </fieldset>
</template>
