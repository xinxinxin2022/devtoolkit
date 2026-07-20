<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { KeyRound, AlertCircle } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('jwt-decoder')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const token = ref('')

function base64UrlDecode(str: string): string {
  // Replace base64url characters with base64 characters
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  // Pad with '=' to make length a multiple of 4
  const pad = base64.length % 4
  if (pad) {
    base64 += '='.repeat(4 - pad)
  }
  return atob(base64)
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp * 1000)
  return date.toLocaleString()
}

const decoded = computed(() => {
  if (!token.value.trim()) {
    return { valid: false, error: null, header: null, payload: null, signature: null }
  }

  const parts = token.value.trim().split('.')
  if (parts.length !== 3) {
    return { valid: false, error: t('jwt.invalidJwt'), header: null, payload: null, signature: null }
  }

  try {
    const headerJson = base64UrlDecode(parts[0])
    const header = JSON.parse(headerJson)

    const payloadJson = base64UrlDecode(parts[1])
    let payload = JSON.parse(payloadJson)

    // Add human-readable labels for standard claims
    const enhancedPayload: Record<string, any> = {}
    for (const [key, value] of Object.entries(payload)) {
      if (key === 'exp' && typeof value === 'number') {
        enhancedPayload[key] = `${value} (${formatDate(value)})`
      } else if (key === 'iat' && typeof value === 'number') {
        enhancedPayload[key] = `${value} (${formatDate(value)})`
      } else if (key === 'nbf' && typeof value === 'number') {
        enhancedPayload[key] = `${value} (${formatDate(value)})`
      } else {
        enhancedPayload[key] = value
      }
    }

    const signature = parts[2]

    return {
      valid: true,
      error: null,
      header,
      payload: enhancedPayload,
      signature,
    }
  } catch (e) {
    return { valid: false, error: 'Failed to decode JWT', header: null, payload: null, signature: null }
  }
})
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Input -->
    <div class="mb-4">
      <label class="text-xs font-medium text-muted-foreground mb-1.5 block">
        {{ t('jwt.encoded') }}
      </label>
      <textarea
        v-model="token"
        class="flex-1 min-h-[120px] w-full rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
        :placeholder="t('jwt.tokenPlaceholder')"
        spellcheck="false"
      />
    </div>

    <!-- Error message -->
    <div
      v-if="decoded.error"
      class="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <AlertCircle class="h-4 w-4" />
      {{ decoded.error }}
    </div>

    <!-- Decoded sections -->
    <div v-if="decoded.valid" class="space-y-4">
      <!-- Header -->
      <div class="rounded-lg border border-border p-4">
        <label class="text-xs font-medium text-muted-foreground mb-2 block">
          {{ t('jwt.headerDecoded') }}
        </label>
        <pre class="font-mono text-sm bg-muted/30 rounded-md p-3 overflow-x-auto">{{ JSON.stringify(decoded.header, null, 2) }}</pre>
      </div>

      <!-- Payload -->
      <div class="rounded-lg border border-border p-4">
        <label class="text-xs font-medium text-muted-foreground mb-2 block">
          {{ t('jwt.payloadDecoded') }}
        </label>
        <pre class="font-mono text-sm bg-muted/30 rounded-md p-3 overflow-x-auto">{{ JSON.stringify(decoded.payload, null, 2) }}</pre>
      </div>

      <!-- Signature -->
      <div class="rounded-lg border border-border p-4">
        <label class="text-xs font-medium text-muted-foreground mb-2 block">
          {{ t('jwt.signature') }}
        </label>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-3 break-all">
          {{ decoded.signature }}
        </div>
        <p class="text-xs text-muted-foreground mt-2">
          {{ t('jwt.signatureNote') }}
        </p>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('jwt.feature1') }}</li>
        <li>{{ t('jwt.feature2') }}</li>
        <li>{{ t('jwt.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
