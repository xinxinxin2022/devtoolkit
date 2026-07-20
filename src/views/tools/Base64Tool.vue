<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Binary, Copy, Check, Trash2, Upload } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('base64')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const mode = ref<'encode' | 'decode'>('encode')
const input = ref('')
const output = ref('')
const error = ref<string | null>(null)
const copied = ref(false)
const fileInfo = ref<{ size: number; mimeType: string } | null>(null)

function encode() {
  error.value = null
  if (!input.value.trim()) {
    output.value = ''
    return
  }
  try {
    const encoder = new TextEncoder()
    const bytes = encoder.encode(input.value)
    const binary = Array.from(bytes)
      .map((b) => String.fromCharCode(b))
      .join('')
    output.value = btoa(binary)
  } catch (e) {
    error.value = t('base64.decodeError')
  }
}

function decode() {
  error.value = null
  if (!input.value.trim()) {
    output.value = ''
    return
  }
  try {
    const binary = atob(input.value.trim())
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const decoder = new TextDecoder()
    output.value = decoder.decode(bytes)
  } catch (e) {
    error.value = t('base64.decodeError')
    output.value = ''
  }
}

function clear() {
  input.value = ''
  output.value = ''
  error.value = null
  fileInfo.value = null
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

function handleFileUpload(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  fileInfo.value = {
    size: file.size,
    mimeType: file.type,
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    output.value = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Mode selector -->
    <div class="flex items-center gap-3 mb-4">
      <label class="text-xs font-medium text-muted-foreground">{{ t('base64.mode') }}</label>
      <div class="flex gap-2">
        <button
          :class="[
            'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
            mode === 'encode'
              ? 'bg-accent text-accent-foreground'
              : 'border border-border hover:bg-muted',
          ]"
          @click="mode = 'encode'"
        >
          {{ t('base64.textToBase64') }}
        </button>
        <button
          :class="[
            'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
            mode === 'decode'
              ? 'bg-accent text-accent-foreground'
              : 'border border-border hover:bg-muted',
          ]"
          @click="mode = 'decode'"
        >
          {{ t('base64.base64ToText') }}
        </button>
      </div>
    </div>

    <!-- Action buttons -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="encode"
      >
        <Binary class="h-3.5 w-3.5" />
        {{ t('base64.encodeText') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="decode"
      >
        {{ t('base64.decodeText') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="clear"
      >
        <Trash2 class="h-3.5 w-3.5" />
        {{ t('common.clear') }}
      </button>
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
          <label class="text-xs font-medium text-muted-foreground">{{ t('common.input') }}</label>
          <span class="text-xs text-muted-foreground">{{ input.length }} {{ t('common.chars') }}</span>
        </div>
        <textarea
          v-model="input"
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="mode === 'encode' ? t('base64.inputPlaceholder') : t('base64.decodePlaceholder')"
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

    <!-- File upload section -->
    <div class="mt-6 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-3">{{ t('base64.encodeFile') }}</h2>
      <div class="space-y-3">
        <label
          class="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-lg p-6 cursor-pointer hover:bg-muted/50 transition-colors"
        >
          <Upload class="h-8 w-8 text-muted-foreground mb-2" />
          <span class="text-sm text-muted-foreground">{{ t('base64.dropFile') }}</span>
          <input type="file" class="hidden" @change="handleFileUpload" />
        </label>

        <div v-if="fileInfo" class="space-y-1 text-sm">
          <div class="flex items-center gap-2">
            <span class="text-muted-foreground">{{ t('base64.fileSize') }}</span>
            <span class="font-medium">{{ formatFileSize(fileInfo.size) }}</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="text-muted-foreground">{{ t('base64.mimeType') }}</span>
            <span class="font-medium">{{ fileInfo.mimeType || 'unknown' }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('base64.feature1') }}</li>
        <li>{{ t('base64.feature2') }}</li>
        <li>{{ t('base64.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
