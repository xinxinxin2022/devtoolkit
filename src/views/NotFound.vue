<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'

useHead({
  title: '404 — Page Not Found | DevToolkit',
})
</script>

<template>
  <div class="flex flex-col items-center justify-center py-20 text-center">
    <h1 class="text-6xl font-bold mb-4">404</h1>
    <p class="text-lg text-muted-foreground mb-6">
      The page you're looking for doesn't exist.
    </p>
    <RouterLink
      to="/"
      class="inline-flex items-center rounded-md bg-accent text-accent-foreground px-4 py-2 text-sm font-medium hover:bg-accent/90 transition-colors"
    >
      ← Back to Home
    </RouterLink>
  </div>
</template>
