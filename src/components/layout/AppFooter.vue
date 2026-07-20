<script setup lang="ts">
import { Code2 } from '@lucide/vue'
import { useI18n } from '@/i18n'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-t py-6 px-4 md:px-6">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
      <div class="flex items-center gap-1.5">
        <Code2 class="h-4 w-4" />
        <span>{{ t('footer.tagline') }}</span>
      </div>
      <div>
        &copy; {{ year }} — {{ t('footer.privacy') }}
      </div>
    </div>
  </footer>
</template>
