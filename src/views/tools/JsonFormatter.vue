<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Braces, Copy, Check, Trash2, AlertCircle, CheckCircle2 } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('json-formatter')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const input = ref('{\n  "name": "DevToolkit",\n  "version": "1.0.0",\n  "tools": [\n    "JSON Formatter",\n    "Base64 Encoder",\n    "Timestamp Converter"\n  ],\n  "features": {\n    "privacy": true,\n    "free": true\n  }\n}')

const indentSize = ref(2)
const error = ref<string | null>(null)
const copied = ref(false)
const isValid = computed(() => {
  if (!input.value.trim()) return null
  try {
    JSON.parse(input.value)
    return true
  } catch {
    return false
  }
})

const output = computed(() => {
  if (!input.value.trim()) return ''
  try {
    const parsed = JSON.parse(input.value)
    return JSON.stringify(parsed, null, indentSize.value)
  } catch (e) {
    return ''
  }
})

function format() {
  error.value = null
  try {
    const parsed = JSON.parse(input.value)
    input.value = JSON.stringify(parsed, null, indentSize.value)
  } catch (e) {
    error.value = (e as Error).message
  }
}

function compress() {
  error.value = null
  try {
    const parsed = JSON.parse(input.value)
    input.value = JSON.stringify(parsed)
  } catch (e) {
    error.value = (e as Error).message
  }
}

function validate(): boolean {
  error.value = null
  try {
    JSON.parse(input.value)
    return true
  } catch (e) {
    error.value = (e as Error).message
    return false
  }
}

function clear() {
  input.value = ''
  error.value = null
}

async function copyOutput() {
  const text = output.value || input.value
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Fallback for non-HTTPS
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

    <!-- Controls -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="format"
      >
        <Braces class="h-3.5 w-3.5" />
        {{ t('jsonFormatter.format') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="compress"
      >
        {{ t('jsonFormatter.compress') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="validate"
      >
        <CheckCircle2 class="h-3.5 w-3.5" />
        {{ t('jsonFormatter.validate') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="clear"
      >
        <Trash2 class="h-3.5 w-3.5" />
        {{ t('jsonFormatter.clear') }}
      </button>

      <div class="flex items-center gap-1.5 ml-auto">
        <label class="text-xs text-muted-foreground">{{ t('jsonFormatter.indent') }}</label>
        <select
          v-model.number="indentSize"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option :value="2">{{ t('jsonFormatter.spaces2') }}</option>
          <option :value="4">{{ t('jsonFormatter.spaces4') }}</option>
          <option :value="8">{{ t('jsonFormatter.spaces8') }}</option>
          <option :value="0">{{ t('jsonFormatter.tab') }}</option>
        </select>
      </div>
    </div>

    <!-- Validation status -->
    <div v-if="isValid !== null" class="mb-3 flex items-center gap-2 text-sm">
      <CheckCircle2 v-if="isValid" class="h-4 w-4 text-green-500" />
      <AlertCircle v-else class="h-4 w-4 text-destructive" />
      <span :class="isValid ? 'text-green-600 dark:text-green-400' : 'text-destructive'">
        {{ isValid ? t('jsonFormatter.validJson') : t('jsonFormatter.invalidJson') }}
      </span>
    </div>

    <!-- Error message -->
    <div
      v-if="error"
      class="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive font-mono"
    >
      {{ error }}
    </div>

    <!-- Editor panels -->
    <div class="grid gap-4 md:grid-cols-2">
      <!-- Input -->
      <div class="flex flex-col">
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-xs font-medium text-muted-foreground">{{ t('jsonFormatter.input') }}</label>
          <span class="text-xs text-muted-foreground">{{ input.length }} {{ t('jsonFormatter.chars') }}</span>
        </div>
        <textarea
          v-model="input"
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('jsonFormatter.placeholder')"
          spellcheck="false"
        />
      </div>

      <!-- Output -->
      <div class="flex flex-col">
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-xs font-medium text-muted-foreground">{{ t('jsonFormatter.output') }}</label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyOutput"
          >
            <Check v-if="copied" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copied ? t('jsonFormatter.copied') : t('jsonFormatter.copy') }}
          </button>
        </div>
        <textarea
          :value="output || input"
          readonly
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y"
          spellcheck="false"
        />
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('jsonFormatter.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('jsonFormatter.feature1') }}</li>
        <li>{{ t('jsonFormatter.feature2') }}</li>
        <li>{{ t('jsonFormatter.feature3') }}</li>
        <li>{{ t('jsonFormatter.feature4') }}</li>
      </ul>
    </div>
  </div>
</template>
