<script setup lang="ts">
import { computed } from 'vue'
import { CalendarCog, Coins, Layers, Palette, SunMoon } from 'lucide-vue-next'

import {
  BaseSelect,
  SegmentedControl,
  SettingsGroup,
  SettingsRow,
  MATERIALS,
  useMaterial,
} from 'rei-kit'
import type { Material } from 'rei-kit'
import { useI18n } from 'vue-i18n'

import LanguagePicker from './LanguagePicker.vue'
import PalettePicker from './PalettePicker.vue'
import ThemePicker from './ThemePicker.vue'
import { useProfile, useUpdateProfile } from '../profile.queries'
import { SUPPORTED_CURRENCIES } from '@/shared/lib/money'

const { t } = useI18n()

const { data: profile } = useProfile()
const update = useUpdateProfile()
const material = useMaterial()

/* rei-kit's materials. Stored on the device rather than the profile: how the
   app looks on this phone is not a fact about the account. */
const MATERIAL_LABEL: Record<Material, string> = {
  quiet: 'settings.materialQuiet',
  glass: 'settings.materialGlass',
  brutal: 'settings.materialBrutal',
  soft: 'settings.materialSoft',
}
const MATERIAL_OPTIONS = computed(() =>
  MATERIALS.map((value) => ({ value, label: t(MATERIAL_LABEL[value]) })),
)

const CURRENCY_OPTIONS = SUPPORTED_CURRENCIES.map((code) => ({ value: code, label: code }))

/**
 * Every day the shortest month has, so the setting can never point at a day
 * some months do not reach — which is also why the column is capped at 28.
 */
const MONTH_START_SELECT_OPTIONS = computed(() =>
  Array.from({ length: 28 }, (_, index) => ({
    value: index + 1,
    label: t('settings.monthStartDay', { day: index + 1 }),
  })),
)

// `?? 'JPY'` rather than a blank control: the row may still be loading, and an
// unselected segmented control looks broken.
const currencyModel = computed<string>({
  get: () => profile.value?.currency ?? 'JPY',
  set: (next) => update.mutate({ currency: next }),
})

const monthStartModel = computed<number>({
  get: () => profile.value?.month_start_day ?? 1,
  set: (next) => update.mutate({ month_start_day: next }),
})
</script>

<template>
  <div class="flex flex-col gap-6">
    <SettingsGroup :title="$t('settings.appearance')">
      <SettingsRow :label="$t('settings.theme')" :icon="SunMoon" stacked>
        <ThemePicker />
      </SettingsRow>
      <SettingsRow :label="$t('settings.palette')" :icon="Palette" stacked>
        <PalettePicker />
      </SettingsRow>
      <SettingsRow :label="$t('settings.material')" :icon="Layers" stacked>
        <SegmentedControl v-model="material" :options="MATERIAL_OPTIONS" />
      </SettingsRow>
    </SettingsGroup>

    <SettingsGroup :title="$t('settings.money')">
      <SettingsRow
        :label="$t('settings.currency')"
        :description="$t('settings.currencyHint')"
        :icon="Coins"
        stacked
      >
        <SegmentedControl v-model="currencyModel" :options="CURRENCY_OPTIONS" />
      </SettingsRow>

      <SettingsRow
        :label="$t('settings.monthStart')"
        :description="$t('settings.monthStartHint')"
        :icon="CalendarCog"
        stacked
      >
        <!-- A select, not a segmented control: twenty-eight options is well past
             where a row of pills stops being readable. The label is hidden
             because the settings row above already names it; dropped entirely,
             the control would have no accessible name at all. -->
        <BaseSelect
          v-model="monthStartModel"
          class="w-full"
          size="sm"
          label-hidden
          :label="$t('settings.monthStart')"
          :options="MONTH_START_SELECT_OPTIONS"
        />
      </SettingsRow>
    </SettingsGroup>

    <SettingsGroup :title="$t('settings.language')">
      <LanguagePicker />
    </SettingsGroup>
  </div>
</template>
