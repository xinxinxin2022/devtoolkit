<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@unhead/vue'
import AppLayout from '@/components/layout/AppLayout.vue'
import { useI18n } from '@/i18n'

const { t, locale } = useI18n()

useHead({
  title: computed(() => t('site.title')),
  meta: computed(() => [
    {
      name: 'description',
      content: t('site.description'),
    },
  ]),
})
</script>

<template>
  <AppLayout>
    <router-view />
  </AppLayout>
</template>
