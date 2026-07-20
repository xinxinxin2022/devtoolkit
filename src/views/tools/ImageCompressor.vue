<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue'
import { useHead } from '@unhead/vue'
import { Upload, Download } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('image-compressor')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

type OutputFormat = 'auto' | 'png' | 'jpg' | 'webp'

const originalFile = ref<File | null>(null)
const originalPreviewUrl = ref('')
const compressedBlob = ref<Blob | null>(null)
const compressedPreviewUrl = ref('')
const quality = ref(0.8)
const outputFormat = ref<OutputFormat>('auto')
const imageDimensions = ref({ width: 0, height: 0 })
const isDragging = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

const formatOptions: { value: OutputFormat; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPG' },
  { value: 'webp', label: 'WebP' },
]

function getOutputMime(): string {
  if (outputFormat.value === 'auto') {
    return originalFile.value?.type || 'image/png'
  }
  switch (outputFormat.value) {
    case 'png': return 'image/png'
    case 'jpg': return 'image/jpeg'
    case 'webp': return 'image/webp'
  }
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const compressionRatio = computed(() => {
  if (!originalFile.value || !compressedBlob.value) return 0
  return Math.round((1 - compressedBlob.value.size / originalFile.value.size) * 100)
})

async function processFile(file: File) {
  if (!file.type.match(/^image\/(png|jpeg|webp)$/)) return

  // Clean up old URLs
  if (originalPreviewUrl.value) URL.revokeObjectURL(originalPreviewUrl.value)
  if (compressedPreviewUrl.value) URL.revokeObjectURL(compressedPreviewUrl.value)

  originalFile.value = file
  originalPreviewUrl.value = URL.createObjectURL(file)
  compressedPreviewUrl.value = ''
  compressedBlob.value = null

  // Load image to get dimensions
  const img = new Image()
  img.src = originalPreviewUrl.value
  await new Promise<void>((resolve, reject) => {
    img.onload = () => {
      imageDimensions.value = { width: img.naturalWidth, height: img.naturalHeight }
      resolve()
    }
    img.onerror = reject
  })

  await compressImage()
}

async function compressImage() {
  if (!originalFile.value) return

  // Clean up old compressed preview
  if (compressedPreviewUrl.value) URL.revokeObjectURL(compressedPreviewUrl.value)

  const img = new Image()
  img.src = originalPreviewUrl.value
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = reject
  })

  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d')!

  const mime = getOutputMime()

  // Fill white background for JPEG (no transparency support)
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  ctx.drawImage(img, 0, 0)

  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((b) => resolve(b!), mime, quality.value)
  })

  compressedBlob.value = blob
  compressedPreviewUrl.value = URL.createObjectURL(blob)
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    processFile(target.files[0])
  }
}

function handleDragOver(event: DragEvent) {
  event.preventDefault()
  isDragging.value = true
}

function handleDragLeave() {
  isDragging.value = false
}

function handleDrop(event: DragEvent) {
  event.preventDefault()
  isDragging.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
    processFile(event.dataTransfer.files[0])
  }
}

function downloadCompressed() {
  if (!compressedBlob.value) return
  const url = URL.createObjectURL(compressedBlob.value)
  const a = document.createElement('a')
  a.href = url
  const ext = getOutputMime().split('/')[1]
  const baseName = originalFile.value?.name.replace(/\.[^.]+$/, '') || 'image'
  a.download = `${baseName}-compressed.${ext === 'jpeg' ? 'jpg' : ext}`
  a.click()
  URL.revokeObjectURL(url)
}

onBeforeUnmount(() => {
  if (originalPreviewUrl.value) URL.revokeObjectURL(originalPreviewUrl.value)
  if (compressedPreviewUrl.value) URL.revokeObjectURL(compressedPreviewUrl.value)
})
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Upload area -->
    <div
      class="mb-6 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 text-center cursor-pointer transition-colors hover:border-accent/50 hover:bg-muted/20"
      :class="{ 'border-accent bg-accent/5': isDragging }"
      @click="fileInput?.click()"
      @dragover="handleDragOver"
      @dragleave="handleDragLeave"
      @drop="handleDrop"
    >
      <Upload class="h-8 w-8 text-muted-foreground mb-2" />
      <p class="text-sm text-muted-foreground">{{ t('imageCompressor.dropImage') }}</p>
      <p class="text-xs text-muted-foreground/70 mt-1">{{ t('imageCompressor.supportedFormats') }}</p>
      <input
        ref="fileInput"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        class="hidden"
        @change="handleFileSelect"
      />
    </div>

    <!-- Settings -->
    <div v-if="originalFile" class="flex flex-wrap items-center gap-4 mb-6">
      <div class="flex items-center gap-2">
        <label class="text-xs font-medium text-muted-foreground">{{ t('imageCompressor.quality') }}</label>
        <input
          v-model.number="quality"
          type="range"
          min="0.1"
          max="1.0"
          step="0.1"
          class="w-32"
          @change="compressImage"
        />
        <span class="text-xs text-muted-foreground w-8">{{ (quality * 100).toFixed(0) }}%</span>
      </div>
      <div class="flex items-center gap-1.5">
        <label class="text-xs font-medium text-muted-foreground">{{ t('imageCompressor.format') }}</label>
        <select
          v-model="outputFormat"
          class="rounded-md border border-border bg-background px-2 py-1 text-xs"
          @change="compressImage"
        >
          <option v-for="f in formatOptions" :key="f.value" :value="f.value">{{ f.label }}</option>
        </select>
      </div>
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors ml-auto"
        @click="downloadCompressed"
      >
        <Download class="h-3.5 w-3.5" />
        {{ t('imageCompressor.downloadImage') }}
      </button>
    </div>

    <!-- Stats -->
    <div v-if="originalFile && compressedBlob" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="rounded-lg border border-border p-3">
        <div class="text-xs text-muted-foreground">{{ t('imageCompressor.originalSize') }}</div>
        <div class="text-sm font-semibold mt-1">{{ formatSize(originalFile.size) }}</div>
      </div>
      <div class="rounded-lg border border-border p-3">
        <div class="text-xs text-muted-foreground">{{ t('imageCompressor.compressedSize') }}</div>
        <div class="text-sm font-semibold mt-1">{{ formatSize(compressedBlob.size) }}</div>
      </div>
      <div class="rounded-lg border border-border p-3">
        <div class="text-xs text-muted-foreground">{{ t('imageCompressor.compression') }}</div>
        <div class="text-sm font-semibold mt-1" :class="compressionRatio > 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive'">
          {{ compressionRatio }}%
        </div>
      </div>
      <div class="rounded-lg border border-border p-3">
        <div class="text-xs text-muted-foreground">{{ t('imageCompressor.dimensions') }}</div>
        <div class="text-sm font-semibold mt-1">{{ imageDimensions.width }} × {{ imageDimensions.height }}</div>
      </div>
    </div>

    <!-- Preview -->
    <div v-if="originalFile" class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col">
        <label class="text-xs font-medium text-muted-foreground mb-1.5">{{ t('imageCompressor.original') }}</label>
        <div class="rounded-md border border-border bg-muted/30 p-2 flex items-center justify-center overflow-hidden">
          <img :src="originalPreviewUrl" :alt="t('imageCompressor.original')" class="max-w-full max-h-[300px] object-contain" />
        </div>
      </div>
      <div class="flex flex-col">
        <label class="text-xs font-medium text-muted-foreground mb-1.5">{{ t('imageCompressor.compressed') }}</label>
        <div class="rounded-md border border-border bg-muted/30 p-2 flex items-center justify-center overflow-hidden">
          <img
            v-if="compressedPreviewUrl"
            :src="compressedPreviewUrl"
            :alt="t('imageCompressor.compressed')"
            class="max-w-full max-h-[300px] object-contain"
          />
          <span v-else class="text-sm text-muted-foreground">Processing...</span>
        </div>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('imageCompressor.feature1') }}</li>
        <li>{{ t('imageCompressor.feature2') }}</li>
        <li>{{ t('imageCompressor.feature3') }}</li>
        <li>{{ t('imageCompressor.feature4') }}</li>
      </ul>
    </div>
  </div>
</template>
