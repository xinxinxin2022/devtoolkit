<script setup lang="ts">
import { Copy, Check } from '@lucide/vue'
import { ref } from 'vue'
import { useI18n } from '@/i18n'

const props = defineProps<{
  title: string
  description: string
}>()

const { t } = useI18n()
const copied = ref(false)

async function copyPageUrl() {
  try {
    await navigator.clipboard.writeText(window.location.href)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = window.location.href
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="mb-6">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">{{ props.title }}</h1>
        <p class="text-sm text-muted-foreground mt-1">{{ props.description }}</p>
      </div>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-muted transition-colors shrink-0"
        :title="copied ? t('tools.copied') : t('tools.copyUrl')"
        @click="copyPageUrl"
      >
        <Check v-if="copied" class="h-3.5 w-3.5 text-green-500" />
        <Copy v-else class="h-3.5 w-3.5" />
        <span>{{ copied ? t('tools.copied') : t('tools.share') }}</span>
      </button>
    </div>
  </div>
</template>
