<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { useI18n } from '@/i18n'

const { t } = useI18n()

useHead({
  title: computed(() => t('notFound.pageTitle')),
})
</script>

<template>
  <div class="flex flex-col items-center justify-center py-20 text-center">
    <h1 class="text-6xl font-bold mb-4">404</h1>
    <p class="text-lg text-muted-foreground mb-6">
      {{ t('notFound.message') }}
    </p>
    <RouterLink
      to="/"
      class="inline-flex items-center rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium hover:bg-accent/90 transition-colors"
    >
      {{ t('notFound.backHome') }}
    </RouterLink>
  </div>
</template>
