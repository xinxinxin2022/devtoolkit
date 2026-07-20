<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useHead } from '@unhead/vue'
import { Clock, Copy, Check, RotateCcw } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('timestamp')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

// Simple parameterized translation helper
function tp(key: string, ...args: (string | number)[]): string {
  let result = t(key)
  args.forEach((arg, i) => {
    result = result.replace(`{${i}}`, String(arg))
  })
  return result
}

const input = ref('')
const copiedField = ref<string | null>(null)

const parsedDate = computed<Date | null>(() => {
  if (!input.value.trim()) return null

  const value = input.value.trim()

  // Try parsing as number (Unix timestamp)
  const num = Number(value)
  if (!isNaN(num)) {
    // If it's a reasonable Unix seconds timestamp (< year 10000), treat as seconds
    // Otherwise treat as milliseconds
    if (num < 1e12) {
      return new Date(num * 1000)
    } else {
      return new Date(num)
    }
  }

  // Try parsing as date string
  const date = new Date(value)
  if (!isNaN(date.getTime())) {
    return date
  }

  return null
})

const isValid = computed(() => parsedDate.value !== null)

const formats = computed(() => {
  if (!parsedDate.value) return []

  const date = parsedDate.value
  const unixSeconds = Math.floor(date.getTime() / 1000)
  const unixMillis = date.getTime()
  const iso = date.toISOString()
  const local = date.toLocaleString()
  const utc = date.toUTCString()
  const relative = getRelativeTime(date)

  return [
    { key: 'unixSeconds', label: t('timestamp.unixSeconds'), value: String(unixSeconds) },
    { key: 'unixMillis', label: t('timestamp.unixMillis'), value: String(unixMillis) },
    { key: 'iso', label: t('timestamp.isoFormat'), value: iso },
    { key: 'local', label: t('timestamp.local'), value: local },
    { key: 'utc', label: t('timestamp.utc'), value: utc },
    { key: 'relative', label: t('timestamp.relative'), value: relative },
  ]
})

function getRelativeTime(date: Date): string {
  const now = Date.now()
  const diff = now - date.getTime()
  const absDiff = Math.abs(diff)
  const isPast = diff > 0

  const seconds = Math.floor(absDiff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  let text: string
  if (seconds < 60) {
    text = tp('timestamp.secondsAgo', seconds)
  } else if (minutes < 60) {
    text = tp('timestamp.minutesAgo', minutes)
  } else if (hours < 24) {
    text = tp('timestamp.hoursAgo', hours)
  } else {
    text = tp('timestamp.daysAgo', days)
  }

  // For future dates, use "fromNow" pattern
  if (!isPast) {
    text = tp('timestamp.fromNow', text)
  }

  return text
}

function setNow() {
  const now = Math.floor(Date.now() / 1000)
  input.value = String(now)
}

async function copyValue(key: string, value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copiedField.value = key
    setTimeout(() => (copiedField.value = null), 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copiedField.value = key
    setTimeout(() => (copiedField.value = null), 2000)
  }
}

function clear() {
  input.value = ''
}

// Watch input changes to trigger conversion
watch(input, () => {
  // Computed properties will automatically update
})
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Input section -->
    <div class="mb-4 space-y-3">
      <div class="flex gap-2">
        <input
          v-model="input"
          type="text"
          class="flex-1 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('timestamp.enterTimestamp')"
        />
        <button
          class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
          @click="setNow"
        >
          <RotateCcw class="h-3.5 w-3.5" />
          {{ t('timestamp.now') }}
        </button>
        <button
          class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
          @click="clear"
        >
          {{ t('common.clear') }}
        </button>
      </div>

      <!-- Invalid date message -->
      <div
        v-if="input.trim() && !isValid"
        class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive font-mono"
      >
        {{ t('timestamp.invalidDate') }}
      </div>
    </div>

    <!-- Formats display -->
    <div v-if="isValid && formats.length > 0" class="space-y-2">
      <div
        v-for="format in formats"
        :key="format.key"
        class="flex items-center justify-between gap-4 rounded-md border border-border p-3 hover:bg-muted/50 transition-colors"
      >
        <div class="flex-1">
          <div class="text-xs font-medium text-muted-foreground mb-1">{{ format.label }}</div>
          <div class="font-mono text-sm">{{ format.value }}</div>
        </div>
        <button
          class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0"
          @click="copyValue(format.key, format.value)"
        >
          <Check v-if="copiedField === format.key" class="h-3.5 w-3.5 text-green-500" />
          <Copy v-else class="h-3.5 w-3.5" />
          {{ copiedField === format.key ? t('common.copied') : t('common.copy') }}
        </button>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!input.trim()"
      class="flex flex-col items-center justify-center py-12 text-center border border-border rounded-lg bg-muted/20"
    >
      <Clock class="h-12 w-12 text-muted-foreground/50 mb-3" />
      <p class="text-sm text-muted-foreground">
        {{ t('timestamp.enterTimestamp') }}
      </p>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('timestamp.feature1') }}</li>
        <li>{{ t('timestamp.feature2') }}</li>
        <li>{{ t('timestamp.feature3') }}</li>
        <li>{{ t('timestamp.feature4') }}</li>
      </ul>
    </div>
  </div>
</template>
