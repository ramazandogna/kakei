<script setup lang="ts">
import { PALETTES, usePalette } from 'rei-kit'

/**
 * rei-kit's ten palettes, as native radios.
 *
 * Native because the arrow keys, the single tab stop and the announcement all
 * come with them. Stored on the device, like the material: how the app looks on
 * this phone is not a fact about the account.
 */
const palette = usePalette()

/** Without a palette the app wears its own pigments, so that option shows them. */
const OWN = ['#12544f', '#2a835f', '#8bbb92', '#b23a2c']
const OPTIONS = PALETTES.map((option) =>
  option.name === 'rei' ? { ...option, label: 'Kakei', swatch: OWN } : option,
)
</script>

<template>
  <fieldset class="grid grid-cols-2 gap-2">
    <legend class="sr-only">{{ $t('settings.palette') }}</legend>

    <label
      v-for="option in OPTIONS"
      :key="option.name"
      class="border-hair rounded-card has-checked:border-primary has-checked:ring-primary has-focus-visible:outline-primary flex min-h-11 cursor-pointer items-center gap-2 border px-2 py-2 has-checked:ring-1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 max-[359px]:gap-1.5"
    >
      <input v-model="palette" type="radio" name="palette" class="sr-only" :value="option.name" />
      <span
        class="grid size-7 shrink-0 grid-cols-2 overflow-hidden rounded-md max-[359px]:size-5"
        aria-hidden="true"
      >
        <span
          v-for="(colour, index) in option.swatch"
          :key="index"
          :style="{ background: colour }"
        />
      </span>
      <span class="text-ink truncate text-sm font-medium max-[359px]:text-xs">{{
        option.label
      }}</span>
    </label>
  </fieldset>
</template>
