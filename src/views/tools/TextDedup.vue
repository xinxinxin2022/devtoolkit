<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { ListFilter, Copy, Check, Trash2 } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('text-dedup')!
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
const output = ref('')
const copied = ref(false)

const stats = computed(() => {
  if (!input.value.trim()) {
    return {
      total: 0,
      unique: 0,
      result: 0,
      duplicates: 0,
    }
  }
  const lines = input.value.split('\n')
  const total = lines.length
  const unique = new Set(lines).size
  const result = output.value.trim() ? output.value.split('\n').length : 0
  const duplicates = total - unique
  return { total, unique, result, duplicates }
})

function removeDuplicates() {
  const lines = input.value.split('\n')
  const seen = new Set<string>()
  const result: string[] = []
  for (const line of lines) {
    if (!seen.has(line)) {
      seen.add(line)
      result.push(line)
    }
  }
  output.value = result.join('\n')
}

function sortAsc() {
  const lines = input.value.split('\n')
  lines.sort((a, b) => a.localeCompare(b))
  output.value = lines.join('\n')
}

function sortDesc() {
  const lines = input.value.split('\n')
  lines.sort((a, b) => b.localeCompare(a))
  output.value = lines.join('\n')
}

function trimLines() {
  const lines = input.value.split('\n')
  output.value = lines.map((l) => l.trim()).join('\n')
}

function removeEmpty() {
  const lines = input.value.split('\n')
  output.value = lines.filter((l) => l.trim() !== '').join('\n')
}

function reverse() {
  const lines = input.value.split('\n')
  output.value = lines.reverse().join('\n')
}

function clearAll() {
  input.value = ''
  output.value = ''
}

async function copyOutput() {
  const text = output.value
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  }
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Action buttons -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="removeDuplicates"
      >
        <ListFilter class="h-3.5 w-3.5" />
        {{ t('textDedup.dedupe') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="sortAsc"
      >
        {{ t('textDedup.sortAsc') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="sortDesc"
      >
        {{ t('textDedup.sortDesc') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="trimLines"
      >
        {{ t('textDedup.trimLines') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="removeEmpty"
      >
        {{ t('textDedup.removeEmpty') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="reverse"
      >
        {{ t('textDedup.reverse') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="clearAll"
      >
        <Trash2 class="h-3.5 w-3.5" />
        {{ t('common.clear') }}
      </button>
    </div>

    <!-- Statistics -->
    <div class="flex flex-wrap items-center gap-4 mb-4 text-sm">
      <span class="text-muted-foreground">
        {{ tp('textDedup.totalLines', stats.total) }}
      </span>
      <span class="text-muted-foreground">
        {{ tp('textDedup.uniqueLines', stats.unique) }}
      </span>
      <span class="text-muted-foreground">
        {{ tp('textDedup.resultLines', stats.result) }}
      </span>
      <span class="text-muted-foreground">
        {{ tp('textDedup.removedDuplicates', stats.duplicates) }}
      </span>
    </div>

    <!-- Editor panels -->
    <div class="grid gap-4 md:grid-cols-2">
      <!-- Input -->
      <div class="flex flex-col">
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-xs font-medium text-muted-foreground">{{ t('common.input') }}</label>
          <span class="text-xs text-muted-foreground">{{ input.length }} {{ t('common.chars') }}</span>
        </div>
        <textarea
          v-model="input"
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('textDedup.inputPlaceholder')"
          spellcheck="false"
        />
      </div>

      <!-- Output -->
      <div class="flex flex-col">
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-xs font-medium text-muted-foreground">{{ t('common.output') }}</label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyOutput"
          >
            <Check v-if="copied" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copied ? t('common.copied') : t('common.copy') }}
          </button>
        </div>
        <textarea
          :value="output"
          readonly
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y"
          spellcheck="false"
        />
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('textDedup.feature1') }}</li>
        <li>{{ t('textDedup.feature2') }}</li>
        <li>{{ t('textDedup.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
