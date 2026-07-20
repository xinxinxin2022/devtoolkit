<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Link, Copy, Check, Trash2, Search } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('url-codec')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const input = ref('')
const output = ref('')
const copied = ref(false)

const parseUrlInput = ref('')
const parsedUrl = ref<{
  protocol: string
  host: string
  hostname: string
  port: string
  pathname: string
  search: string
  hash: string
  origin: string
  params: Array<{ key: string; value: string }>
} | null>(null)
const parseError = ref(false)

function encodeUrl() {
  try {
    output.value = encodeURI(input.value)
  } catch (e) {
    output.value = ''
  }
}

function decodeUrl() {
  try {
    output.value = decodeURI(input.value)
  } catch (e) {
    output.value = ''
  }
}

function encodeComponent() {
  try {
    output.value = encodeURIComponent(input.value)
  } catch (e) {
    output.value = ''
  }
}

function decodeComponent() {
  try {
    output.value = decodeURIComponent(input.value)
  } catch (e) {
    output.value = ''
  }
}

function clear() {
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

function parseUrl() {
  parseError.value = false
  parsedUrl.value = null

  if (!parseUrlInput.value.trim()) return

  try {
    const url = new URL(parseUrlInput.value)
    const params: Array<{ key: string; value: string }> = []
    url.searchParams.forEach((value, key) => {
      params.push({ key, value })
    })

    parsedUrl.value = {
      protocol: url.protocol,
      host: url.host,
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      origin: url.origin,
      params,
    }
  } catch (e) {
    parseError.value = true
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
        @click="encodeUrl"
      >
        <Link class="h-3.5 w-3.5" />
        {{ t('urlCodec.encodeUrl') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="decodeUrl"
      >
        {{ t('urlCodec.decodeUrl') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="encodeComponent"
      >
        {{ t('urlCodec.encodeComponent') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="decodeComponent"
      >
        {{ t('urlCodec.decodeComponent') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="clear"
      >
        <Trash2 class="h-3.5 w-3.5" />
        {{ t('common.clear') }}
      </button>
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
          :placeholder="t('urlCodec.inputPlaceholder')"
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

    <!-- URL Parser section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-3">{{ t('urlCodec.parseUrl') }}</h2>
      <div class="flex gap-2 mb-4">
        <input
          v-model="parseUrlInput"
          type="text"
          class="flex-1 rounded-md border border-border bg-muted/30 px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          placeholder="https://example.com/path?key=value#hash"
          @keyup.enter="parseUrl"
        />
        <button
          class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
          @click="parseUrl"
        >
          <Search class="h-3.5 w-3.5" />
          {{ t('urlCodec.parseUrl') }}
        </button>
      </div>

      <!-- Parse error -->
      <div
        v-if="parseError"
        class="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive font-mono"
      >
        {{ t('urlCodec.invalidUrl') }}
      </div>

      <!-- Parsed URL display -->
      <div v-if="parsedUrl" class="space-y-3">
        <table class="w-full text-sm">
          <tbody>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.protocol') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.protocol }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.host') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.host }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.hostname') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.hostname }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.port') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.port || '(default)' }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.pathname') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.pathname }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.search') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.search || '(none)' }}</td>
            </tr>
            <tr class="border-b border-border">
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.hash') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.hash || '(none)' }}</td>
            </tr>
            <tr>
              <td class="py-1.5 pr-3 font-medium text-muted-foreground">{{ t('urlCodec.origin') }}</td>
              <td class="py-1.5 font-mono">{{ parsedUrl.origin }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Query parameters -->
        <div v-if="parsedUrl.params.length > 0">
          <h3 class="text-xs font-medium text-muted-foreground mb-2">{{ t('urlCodec.params') }}</h3>
          <table class="w-full text-sm border border-border rounded-md">
            <thead>
              <tr class="border-b border-border bg-muted/50">
                <th class="py-1.5 px-3 text-left text-xs font-medium text-muted-foreground">{{ t('urlCodec.key') }}</th>
                <th class="py-1.5 px-3 text-left text-xs font-medium text-muted-foreground">{{ t('urlCodec.value') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(param, index) in parsedUrl.params"
                :key="index"
                class="border-b border-border last:border-0"
              >
                <td class="py-1.5 px-3 font-mono text-xs">{{ param.key }}</td>
                <td class="py-1.5 px-3 font-mono text-xs">{{ param.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="text-sm text-muted-foreground">
          {{ t('urlCodec.noParams') }}
        </div>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('urlCodec.feature1') }}</li>
        <li>{{ t('urlCodec.feature2') }}</li>
        <li>{{ t('urlCodec.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
