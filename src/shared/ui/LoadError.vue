<script setup lang="ts">
import { CloudOff } from 'lucide-vue-next'
import { BaseButton, EmptyState } from 'rei-kit'

/**
 * A request that failed, said as a failure.
 *
 * Without it a screen whose query was rejected falls through to its empty
 * state, and a money app that answers "¥0, nothing here" to a server error has
 * told someone their ledger is gone.
 */
defineProps<{ busy?: boolean }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div role="alert">
    <EmptyState :title="$t('error.loadTitle')" :description="$t('error.loadBody')">
      <template #icon><CloudOff class="mx-auto size-6" /></template>
      <template #action>
        <BaseButton size="sm" :loading="busy" @click="$emit('retry')">
          {{ $t('error.retry') }}
        </BaseButton>
      </template>
    </EmptyState>
  </div>
</template>
