<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { Plus } from 'lucide-vue-next'

import { BaseSheet } from 'rei-kit'
import { FabButton, OfflineBanner } from 'rei-kit/app'
import { useOnboarding } from '@/features/onboarding/onboarding'
import AppNavbar from '@/layouts/components/app/AppNavbar.vue'
import AppTopBar from '@/layouts/components/app/AppTopBar.vue'

/**
 * Loaded on demand, not with the app.
 *
 * The form brings the category picker and the whole categories query with it,
 * for a sheet the first paint never shows. The sheet animates for ~280ms, which
 * is longer than the chunk takes to arrive on a connection that has already
 * loaded the app.
 */
const TransactionForm = defineAsyncComponent(
  () => import('@/features/transactions/components/TransactionForm.vue'),
)

/** A screen shown once, ever — it has no business on the critical path. */
const OnboardingTour = defineAsyncComponent(
  () => import('@/features/onboarding/components/OnboardingTour.vue'),
)

// First run only. Mounted here rather than in a view so it survives tab changes
// and covers the chrome as well as the page.
const tour = useOnboarding()
onMounted(tour.openIfFirstRun)

/**
 * Latches on first open and never lets go.
 *
 * Gating the component on `isOpen` alone would tear it out of the DOM the
 * instant it closes, so its leave transition would never play. This defers the
 * chunk for a returning user without costing the animation.
 */
const tourMounted = ref(false)
watch(tour.isOpen, (open) => {
  if (open) tourMounted.value = true
})

const route = useRoute()

/** Recording is reachable from every tab. Settings is for something else, and there it covered the controls. */
const createOpen = ref(false)
</script>

<template>
  <div class="app-layout global-wrapper" :class="{ 'has-add': route.meta.tab }">
    <AppTopBar />

    <AppNavbar />

    <OfflineBanner :label="$t('offline')" />

    <!--
    Content
    -->
    <main class="page-content">
      <slot />
    </main>

    <FabButton v-if="route.meta.tab" :label="$t('transaction.new')" @click="createOpen = true">
      <Plus />
    </FabButton>

    <OnboardingTour v-if="tourMounted" />

    <BaseSheet
      v-model="createOpen"
      :title="$t('transaction.new')"
      :subtitle="$t('transaction.newSubtitle')"
      :close-label="$t('common.close')"
    >
      <TransactionForm @saved="createOpen = false" />
    </BaseSheet>
  </div>
</template>

<style scoped>
@reference "@/assets/main.css";

/* min-height: 0 lets these flex items shrink below their content, which is
   what allows .page-slide's own overflow-y-auto to take over. Without it the
   default min-height: auto pushes the layout past the shell and nothing
   scrolls. */
.app-layout {
  display: flex;
  flex-grow: 1;
  min-height: 0;
}

.page-content {
  @apply relative mt-2 min-h-0 w-full grow overflow-hidden;
}

.global-wrapper {
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* Adding sits beside the tabs, on their line. Above them it covered the amounts,
   which live at the right edge of every row. */
.has-add :deep(.tab-bar) {
  padding-right: 5.25rem;
}

.has-add :deep(.rk-fab-slot) {
  bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
}

.has-add :deep(.rk-fab) {
  height: 4rem;
  width: 4rem;
  justify-content: center;
  padding: 0;
  box-shadow: var(--shadow-raised);
}

.has-add :deep(.rk-fab-icon svg) {
  width: 1.625rem;
  height: 1.625rem;
}

.has-add :deep(.rk-fab-label) {
  @apply sr-only;
}

/* The rows end before the bar instead of showing through its labels. */
.app-layout :deep(.tab-bar-inner) {
  background-color: color-mix(in oklab, var(--color-surface) 97%, transparent);
}

.page-content::after {
  content: '';
  position: absolute;
  inset: auto 0 0;
  height: calc(6.5rem + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(to top, var(--color-surface) 45%, transparent);
  pointer-events: none;
}

/* The notice takes its own line; it used to lie on the name of the month. */
.app-layout :deep(.rk-offline-banner) {
  position: static;
  flex: none;
  max-width: 328px;
  transform: none;
  /* White by day, ink at night: the kit's ink on amber measured about 3:1. */
  color: var(--color-on-warning);
}
</style>
