<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Braces, Copy, Check, Trash2, AlertCircle, CheckCircle2 } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'

const tool = getToolBySlug('json-formatter')!

useHead({
  title: `${tool.name} — DevToolkit`,
  meta: [
    { name: 'description', content: tool.description },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ],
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
    <ToolPageHeader :title="tool.name" :description="tool.description" />

    <!-- Controls -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="format"
      >
        <Braces class="h-3.5 w-3.5" />
        Format
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="compress"
      >
        Compress
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="validate"
      >
        <CheckCircle2 class="h-3.5 w-3.5" />
        Validate
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="clear"
      >
        <Trash2 class="h-3.5 w-3.5" />
        Clear
      </button>

      <div class="flex items-center gap-1.5 ml-auto">
        <label class="text-xs text-muted-foreground">Indent:</label>
        <select
          v-model.number="indentSize"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option :value="2">2 spaces</option>
          <option :value="4">4 spaces</option>
          <option :value="8">8 spaces</option>
          <option :value="0">Tab</option>
        </select>
      </div>
    </div>

    <!-- Validation status -->
    <div v-if="isValid !== null" class="mb-3 flex items-center gap-2 text-sm">
      <CheckCircle2 v-if="isValid" class="h-4 w-4 text-green-500" />
      <AlertCircle v-else class="h-4 w-4 text-destructive" />
      <span :class="isValid ? 'text-green-600 dark:text-green-400' : 'text-destructive'">
        {{ isValid ? 'Valid JSON' : 'Invalid JSON' }}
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
          <label class="text-xs font-medium text-muted-foreground">Input</label>
          <span class="text-xs text-muted-foreground">{{ input.length }} chars</span>
        </div>
        <textarea
          v-model="input"
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          placeholder="Paste your JSON here..."
          spellcheck="false"
        />
      </div>

      <!-- Output -->
      <div class="flex flex-col">
        <div class="flex items-center justify-between mb-1.5">
          <label class="text-xs font-medium text-muted-foreground">Output</label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyOutput"
          >
            <Check v-if="copied" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copied ? 'Copied!' : 'Copy' }}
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
      <h2 class="text-sm font-semibold mb-2">About this tool</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>All processing happens locally in your browser — no data is sent to any server.</li>
        <li>Supports formatting (pretty-print), compression (minify), and validation.</li>
        <li>Adjustable indentation: 2 spaces, 4 spaces, 8 spaces, or tabs.</li>
        <li>Real-time validation status indicator as you type.</li>
      </ul>
    </div>
  </div>
</template>
