import { PALETTES, setPaletteStorageKey, setThemeStorageKey, usePalette, useTheme } from 'rei-kit'
import type { PaletteName } from 'rei-kit'
import { ref, watch } from 'vue'

/*
 * What the page shows. The prerendered HTML knows neither the visitor's theme
 * nor their palette, so both start at the default and take the real value once
 * the page is alive; the script in index.html has coloured it before that.
 */
const palette = ref<PaletteName>('rei')
const dark = ref(false)

/** Each palette with the three colours of the ledger. Kakei's own comes first. */
export const SWATCHES = PALETTES.map(({ name, label, light }) =>
  name === 'rei'
    ? { name, label: 'Kakei', colours: ['#2a835f', '#b23a2c', '#12544f'] as const }
    : { name, label, colours: [light.positive, light.negative, light.primary] as const },
)

/** @returns The page's palette and theme, and the ways to change them. */
export function useAppearance() {
  return {
    palette,
    dark,
    choosePalette: (name: PaletteName) => (usePalette().value = name),
    toggleTheme: () => {
      useTheme().value = dark.value ? 'light' : 'dark'
      try {
        // Newer than the theme on the account; the app saves it there.
        localStorage.setItem('kakei-theme-chosen', '1')
      } catch {
        /* storage blocked: the choice lasts as long as the page */
      }
    },
  }
}

/**
 * Reads the stored choices and follows them, and the system while there is none.
 *
 * The storage keys are the app's: one address, one look.
 */
export function startAppearance() {
  setThemeStorageKey('kakei-theme')
  setPaletteStorageKey('kakei-palette')

  const theme = useTheme()
  const night = matchMedia('(prefers-color-scheme: dark)')
  const follow = () => {
    dark.value = theme.value === 'dark' || (theme.value === 'system' && night.matches)
  }

  watch(theme, follow, { immediate: true })
  night.addEventListener('change', follow)

  // Kakei's own colours are the absence of the attribute, which the kit sees to.
  watch(usePalette(), (name) => (palette.value = name), { immediate: true })
}
