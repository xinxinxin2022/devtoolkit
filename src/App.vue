<script setup lang="ts">
import { useHead } from '@unhead/vue'
import AppLayout from '@/components/layout/AppLayout.vue'

useHead({
  title: 'DevToolkit — Free Online Developer Tools',
  meta: [
    {
      name: 'description',
      content:
        'All-in-one developer tools running entirely in your browser. Privacy-first, no server, no tracking.',
    },
  ],
})
</script>

<template>
  <AppLayout>
    <router-view />
  </AppLayout>
</template>
