<script setup lang="ts">
import { useWords } from '../words'
import SiteIcon from './SiteIcon.vue'

const { size = 'big' } = defineProps<{ size?: 'big' | 'small' | 'plain' }>()
const { t } = useWords()
</script>

<template>
  <a
    class="btn btn--main"
    :class="size !== 'plain' && `btn--${size}`"
    href="/app/"
    :aria-label="t('Uygulamayı dene', 'Try the app')"
  >
    <SiteIcon name="go" /><span>{{ t('Uygulamayı dene', 'Try the app') }}</span>
  </a>
</template>
