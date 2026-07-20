<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { ArrowLeftRight, Copy, Check } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'
import * as yaml from 'js-yaml'
import { XMLParser, XMLBuilder } from 'fast-xml-parser'

const tool = getToolBySlug('data-converter')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

type Format = 'json' | 'yaml' | 'xml' | 'csv'

const fromFormat = ref<Format>('json')
const toFormat = ref<Format>('yaml')
const input = ref('{\n  "name": "John",\n  "age": 30,\n  "city": "New York"\n}')
const error = ref<string | null>(null)
const copied = ref(false)

const formats: { value: Format; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'yaml', label: 'YAML' },
  { value: 'xml', label: 'XML' },
  { value: 'csv', label: 'CSV' },
]

function parseInput(text: string, format: Format): unknown {
  switch (format) {
    case 'json':
      return JSON.parse(text)
    case 'yaml':
      return yaml.load(text)
    case 'xml': {
      const parser = new XMLParser()
      return parser.parse(text)
    }
    case 'csv':
      return parseCsv(text)
  }
}

function parseCsv(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n').filter((l) => l.trim())
  if (lines.length < 2) return []
  const headers = splitCsvLine(lines[0])
  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line)
    const obj: Record<string, string> = {}
    headers.forEach((h, i) => {
      obj[h] = values[i] || ''
    })
    return obj
  })
}

function splitCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function stringifyOutput(data: unknown, format: Format): string {
  switch (format) {
    case 'json':
      return JSON.stringify(data, null, 2)
    case 'yaml':
      return yaml.dump(data)
    case 'xml': {
      const builder = new XMLBuilder({ format: true, indentBy: '  ' })
      return builder.build({ root: data })
    }
    case 'csv':
      return toCsv(data)
  }
}

function toCsv(data: unknown): string {
  if (!Array.isArray(data) || data.length === 0) return ''
  const arr = data as Record<string, unknown>[]
  const headers = [...new Set(arr.flatMap((obj) => Object.keys(obj)))]
  const rows = arr.map((obj) =>
    headers
      .map((h) => {
        const val = String(obj[h] ?? '')
        return val.includes(',') || val.includes('"') || val.includes('\n')
          ? `"${val.replace(/"/g, '""')}"`
          : val
      })
      .join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}

const output = computed(() => {
  error.value = null
  if (!input.value.trim()) return ''
  if (fromFormat.value === toFormat.value) return input.value
  try {
    const parsed = parseInput(input.value, fromFormat.value)
    return stringifyOutput(parsed, toFormat.value)
  } catch (e) {
    error.value = (e as Error).message
    return ''
  }
})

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

    <!-- Format selectors -->
    <div class="flex flex-wrap items-center gap-4 mb-4">
      <div class="flex items-center gap-1.5">
        <label class="text-xs font-medium text-muted-foreground">{{ t('dataConverter.from') }}</label>
        <select
          v-model="fromFormat"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option v-for="f in formats" :key="f.value" :value="f.value">{{ f.label }}</option>
        </select>
      </div>
      <ArrowLeftRight class="h-4 w-4 text-muted-foreground" />
      <div class="flex items-center gap-1.5">
        <label class="text-xs font-medium text-muted-foreground">{{ t('dataConverter.to') }}</label>
        <select
          v-model="toFormat"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option v-for="f in formats" :key="f.value" :value="f.value">{{ f.label }}</option>
        </select>
      </div>
    </div>

    <!-- Error message -->
    <div
      v-if="error"
      class="mb-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive font-mono"
    >
      {{ t('dataConverter.convertError') }}: {{ error }}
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
          :placeholder="t('dataConverter.inputPlaceholder')"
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
        <li>{{ t('dataConverter.feature1') }}</li>
        <li>{{ t('dataConverter.feature2') }}</li>
        <li>{{ t('dataConverter.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
