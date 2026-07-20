<script setup lang="ts">
import { ref, watch, onMounted, nextTick, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Download } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'
import QRCode from 'qrcode'

const tool = getToolBySlug('qr-generator')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const content = ref('https://example.com')
const size = ref(256)
const errorCorrection = ref<'L' | 'M' | 'Q' | 'H'>('M')
const canvasEl = ref<HTMLCanvasElement | null>(null)
const svgString = ref('')

const sizes = [128, 256, 512, 1024]

const ecLevels: { value: 'L' | 'M' | 'Q' | 'H'; labelKey: string }[] = [
  { value: 'L', labelKey: 'qrGenerator.low' },
  { value: 'M', labelKey: 'qrGenerator.medium' },
  { value: 'Q', labelKey: 'qrGenerator.quartile' },
  { value: 'H', labelKey: 'qrGenerator.high' },
]

async function generateQR() {
  if (!content.value) {
    // Clear canvas
    if (canvasEl.value) {
      const ctx = canvasEl.value.getContext('2d')
      if (ctx) {
        ctx.clearRect(0, 0, canvasEl.value.width, canvasEl.value.height)
      }
    }
    svgString.value = ''
    return
  }

  try {
    // Render to canvas (PNG)
    if (canvasEl.value) {
      await QRCode.toCanvas(canvasEl.value, content.value, {
        errorCorrectionLevel: errorCorrection.value,
        width: size.value,
        margin: 2,
      })
    }

    // Generate SVG string
    svgString.value = await QRCode.toString(content.value, {
      errorCorrectionLevel: errorCorrection.value,
      width: size.value,
      margin: 2,
      type: 'svg',
    })
  } catch {
    // Silently handle errors (e.g., content too long for QR)
  }
}

// Real-time generation
watch([content, size, errorCorrection], () => {
  nextTick(() => generateQR())
})

onMounted(() => {
  generateQR()
})

async function downloadPng() {
  if (!canvasEl.value) return
  const dataUrl = canvasEl.value.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = 'qrcode.png'
  a.click()
}

async function downloadSvg() {
  if (!svgString.value) return
  const blob = new Blob([svgString.value], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'qrcode.svg'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Content input -->
    <div class="mb-4">
      <label class="text-xs font-medium text-muted-foreground mb-1.5 block">{{ t('qrGenerator.content') }}</label>
      <input
        v-model="content"
        type="text"
        class="w-full rounded-md border border-border bg-muted/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
        :placeholder="t('qrGenerator.placeholder')"
      />
    </div>

    <!-- Settings -->
    <div class="flex flex-wrap items-center gap-4 mb-6">
      <div class="flex items-center gap-1.5">
        <label class="text-xs font-medium text-muted-foreground">{{ t('qrGenerator.size') }}</label>
        <select
          v-model.number="size"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option v-for="s in sizes" :key="s" :value="s">{{ s }}×{{ s }}</option>
        </select>
      </div>
      <div class="flex items-center gap-1.5">
        <label class="text-xs font-medium text-muted-foreground">{{ t('qrGenerator.errorCorrection') }}</label>
        <select
          v-model="errorCorrection"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
        >
          <option v-for="ec in ecLevels" :key="ec.value" :value="ec.value">{{ t(ec.labelKey) }}</option>
        </select>
      </div>
    </div>

    <!-- QR Code display -->
    <div class="flex flex-col items-center mb-6">
      <div class="rounded-lg border border-border bg-background p-4 inline-block">
        <canvas ref="canvasEl" :width="size" :height="size" />
      </div>
    </div>

    <!-- Download buttons -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="downloadPng"
      >
        <Download class="h-3.5 w-3.5" />
        {{ t('qrGenerator.downloadPng') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="downloadSvg"
      >
        <Download class="h-3.5 w-3.5" />
        {{ t('qrGenerator.downloadSvg') }}
      </button>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('qrGenerator.feature1') }}</li>
        <li>{{ t('qrGenerator.feature2') }}</li>
        <li>{{ t('qrGenerator.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
