<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useHead } from '@unhead/vue'
import { Palette, Copy, Check } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('color-converter')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

// Color state
const hexInput = ref('#3b82f6')
const textInput = ref('#3b82f6')
const copiedField = ref<string | null>(null)

// Parse color from various formats
function parseColor(color: string): { r: number; g: number; b: number } | null {
  // Remove whitespace
  color = color.trim()

  // Try HEX format
  const hexMatch = color.match(/^#?([a-f\d]{3}|[a-f\d]{6})$/i)
  if (hexMatch) {
    let hex = hexMatch[1]
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('')
    }
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    return { r, g, b }
  }

  // Try RGB format
  const rgbMatch = color.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i)
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1]),
      g: parseInt(rgbMatch[2]),
      b: parseInt(rgbMatch[3]),
    }
  }

  // Try HSL format
  const hslMatch = color.match(/^hsla?\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%/i)
  if (hslMatch) {
    return hslToRgb(
      parseInt(hslMatch[1]),
      parseInt(hslMatch[2]),
      parseInt(hslMatch[3])
    )
  }

  return null
}

// Convert RGB to HEX
function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, c))).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

// Convert RGB to HSL
function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

// Convert HSL to RGB
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360
  s /= 100
  l /= 100

  let r, g, b

  if (s === 0) {
    r = g = b = l
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1 / 6) return p + (q - p) * 6 * t
      if (t < 1 / 2) return q
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
      return p
    }

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s
    const p = 2 * l - q
    r = hue2rgb(p, q, h + 1 / 3)
    g = hue2rgb(p, q, h)
    b = hue2rgb(p, q, h - 1 / 3)
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  }
}

// Convert RGB to OKLCH (simplified conversion)
function rgbToOklch(r: number, g: number, b: number): { l: number; c: number; h: number } {
  // Normalize RGB to 0-1
  r /= 255
  g /= 255
  b /= 255

  // Apply sRGB companding (linearize)
  const linearize = (c: number) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  r = linearize(r)
  g = linearize(g)
  b = linearize(b)

  // Convert to XYZ (D65)
  const x = r * 0.4122214708 + g * 0.5363325363 + b * 0.0514459929
  const y = r * 0.2119034982 + g * 0.6806995451 + b * 0.1073969566
  const z = r * 0.0883024619 + g * 0.2817188376 + b * 0.6299787005

  // Convert XYZ to LMS using OKLab matrix
  const l_ = 0.41478972 * x + 0.579999 * y + 0.0146480 * z
  const m_ = 0.21110517 * x + 0.68071367 * y + 0.10818066 * z
  const s_ = 0.01770992 * x + 0.13950000 * y + 0.66841000 * z

  // Apply cube root
  const l = Math.cbrt(l_)
  const m = Math.cbrt(m_)
  const s = Math.cbrt(s_)

  // Convert to Lab
  const L = 0.21045426 * l + 0.79361776 * m - 0.00407202 * s
  const a = 1.97799850 * l - 2.42859224 * m + 0.45059374 * s
  const bLab = 0.02590404 * l + 0.78277170 * m - 0.80867574 * s

  // Convert to LCH
  const C = Math.sqrt(a * a + bLab * bLab)
  let H = Math.atan2(bLab, a) * 180 / Math.PI
  if (H < 0) H += 360

  return {
    l: Math.round(L * 100 * 100) / 100,
    c: Math.round(C * 1000) / 1000,
    h: Math.round(H * 10) / 10,
  }
}

// Computed color values
const currentRgb = computed(() => parseColor(hexInput.value))

const hexValue = computed(() => {
  if (!currentRgb.value) return ''
  return rgbToHex(currentRgb.value.r, currentRgb.value.g, currentRgb.value.b).toUpperCase()
})

const rgbValue = computed(() => {
  if (!currentRgb.value) return ''
  return `rgb(${currentRgb.value.r}, ${currentRgb.value.g}, ${currentRgb.value.b})`
})

const hslValue = computed(() => {
  if (!currentRgb.value) return ''
  const hsl = rgbToHsl(currentRgb.value.r, currentRgb.value.g, currentRgb.value.b)
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
})

const oklchValue = computed(() => {
  if (!currentRgb.value) return ''
  const oklch = rgbToOklch(currentRgb.value.r, currentRgb.value.g, currentRgb.value.b)
  return `oklch(${oklch.l}%, ${oklch.c}, ${oklch.h})`
})

// Watch for text input changes
watch(textInput, (newVal) => {
  const parsed = parseColor(newVal)
  if (parsed) {
    hexInput.value = rgbToHex(parsed.r, parsed.g, parsed.b)
  }
})

// Watch for color picker changes
watch(hexInput, (newVal) => {
  textInput.value = newVal.toUpperCase()
})

// Copy function
async function copyToClipboard(text: string, field: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedField.value = field
    setTimeout(() => (copiedField.value = null), 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copiedField.value = field
    setTimeout(() => (copiedField.value = null), 2000)
  }
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Color picker and preview -->
    <div class="grid gap-4 md:grid-cols-2 mb-4">
      <!-- Color picker -->
      <div class="rounded-lg border border-border p-4">
        <label class="text-xs font-medium text-muted-foreground mb-2 block">
          {{ t('colorConverter.pickColor') }}
        </label>
        <input
          v-model="hexInput"
          type="color"
          class="w-full h-32 rounded-md cursor-pointer border border-border"
        />
      </div>

      <!-- Preview and text input -->
      <div class="rounded-lg border border-border p-4">
        <label class="text-xs font-medium text-muted-foreground mb-2 block">
          {{ t('colorConverter.preview') }}
        </label>
        <div
          class="w-full h-20 rounded-md border border-border mb-3"
          :style="{ backgroundColor: hexValue }"
        />
        <input
          v-model="textInput"
          type="text"
          class="w-full rounded-md border border-border bg-muted/30 p-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('colorConverter.enterColor')"
          spellcheck="false"
        />
      </div>
    </div>

    <!-- Color formats -->
    <div class="space-y-3 mb-4">
      <!-- HEX -->
      <div class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">
            {{ t('colorConverter.hex') }}
          </label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyToClipboard(hexValue, 'hex')"
          >
            <Check v-if="copiedField === 'hex'" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copiedField === 'hex' ? t('colorConverter.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-2 break-all">
          {{ hexValue }}
        </div>
      </div>

      <!-- RGB -->
      <div class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">
            {{ t('colorConverter.rgb') }}
          </label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyToClipboard(rgbValue, 'rgb')"
          >
            <Check v-if="copiedField === 'rgb'" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copiedField === 'rgb' ? t('colorConverter.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-2 break-all">
          {{ rgbValue }}
        </div>
      </div>

      <!-- HSL -->
      <div class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">
            {{ t('colorConverter.hsl') }}
          </label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyToClipboard(hslValue, 'hsl')"
          >
            <Check v-if="copiedField === 'hsl'" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copiedField === 'hsl' ? t('colorConverter.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-2 break-all">
          {{ hslValue }}
        </div>
      </div>

      <!-- OKLCH -->
      <div class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">
            {{ t('colorConverter.oklch') }}
          </label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyToClipboard(oklchValue, 'oklch')"
          >
            <Check v-if="copiedField === 'oklch'" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ copiedField === 'oklch' ? t('colorConverter.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-2 break-all">
          {{ oklchValue }}
        </div>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('colorConverter.feature1') }}</li>
        <li>{{ t('colorConverter.feature2') }}</li>
        <li>{{ t('colorConverter.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
