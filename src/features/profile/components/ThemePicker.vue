<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { SegmentedControl } from 'rei-kit'
import type { ThemePreference } from 'rei-kit'

import { useThemePreference } from '../use-theme-preference'

const { t } = useI18n()
const theme = useThemePreference()

const options = computed(() => [
  { value: 'system' as ThemePreference, label: t('settings.themeSystem') },
  { value: 'light' as ThemePreference, label: t('settings.themeLight') },
  { value: 'dark' as ThemePreference, label: t('settings.themeDark') },
])
</script>

<template>
  <SegmentedControl v-model="theme" :options="options" />
</template>
