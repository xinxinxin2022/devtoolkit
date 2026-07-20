<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { KeyRound, Copy, Check, RefreshCw } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'
import { v4 as uuidv4 } from 'uuid'

const tool = getToolBySlug('generator')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

// Tab state
const activeTab = ref<'password' | 'uuid'>('password')

// Password generation state
const passwordLength = ref(16)
const useUppercase = ref(true)
const useLowercase = ref(true)
const useNumbers = ref(true)
const useSymbols = ref(true)
const generatedPassword = ref('')
const passwordCopied = ref(false)

// UUID generation state
const uuidCount = ref(5)
const generatedUuids = ref<string[]>([])
const uuidsCopied = ref(false)

function generatePassword() {
  const chars: string[] = []
  if (useUppercase.value) chars.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  if (useLowercase.value) chars.push('abcdefghijklmnopqrstuvwxyz')
  if (useNumbers.value) chars.push('0123456789')
  if (useSymbols.value) chars.push('!@#$%^&*()_+-=[]{}|;:,.<>?')

  if (chars.length === 0) {
    generatedPassword.value = ''
    return
  }

  const allChars = chars.join('')
  const array = new Uint32Array(passwordLength.value)
  crypto.getRandomValues(array)

  let password = ''
  for (let i = 0; i < passwordLength.value; i++) {
    password += allChars[array[i] % allChars.length]
  }
  generatedPassword.value = password
}

function generateUuids() {
  const uuids: string[] = []
  for (let i = 0; i < uuidCount.value; i++) {
    uuids.push(uuidv4())
  }
  generatedUuids.value = uuids
}

async function copyPassword() {
  if (!generatedPassword.value) return
  try {
    await navigator.clipboard.writeText(generatedPassword.value)
    passwordCopied.value = true
    setTimeout(() => (passwordCopied.value = false), 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = generatedPassword.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    passwordCopied.value = true
    setTimeout(() => (passwordCopied.value = false), 2000)
  }
}

async function copyUuids() {
  if (generatedUuids.value.length === 0) return
  const text = generatedUuids.value.join('\n')
  try {
    await navigator.clipboard.writeText(text)
    uuidsCopied.value = true
    setTimeout(() => (uuidsCopied.value = false), 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    uuidsCopied.value = true
    setTimeout(() => (uuidsCopied.value = false), 2000)
  }
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Tab selector -->
    <div class="flex gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
        :class="activeTab === 'password' ? 'bg-accent text-accent-foreground' : 'border border-border hover:bg-muted'"
        @click="activeTab = 'password'"
      >
        {{ t('generator.password') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
        :class="activeTab === 'uuid' ? 'bg-accent text-accent-foreground' : 'border border-border hover:bg-muted'"
        @click="activeTab = 'uuid'"
      >
        {{ t('generator.uuid') }}
      </button>
    </div>

    <!-- Password tab -->
    <div v-if="activeTab === 'password'" class="space-y-4">
      <!-- Options -->
      <div class="rounded-lg border border-border p-4 space-y-3">
        <div class="flex items-center gap-3">
          <label class="text-xs font-medium text-muted-foreground min-w-[80px]">
            {{ t('generator.length') }} {{ passwordLength }}
          </label>
          <input
            v-model.number="passwordLength"
            type="range"
            min="8"
            max="128"
            class="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="useUppercase" type="checkbox" class="rounded" />
            <span class="text-sm">{{ t('generator.uppercase') }}</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="useLowercase" type="checkbox" class="rounded" />
            <span class="text-sm">{{ t('generator.lowercase') }}</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="useNumbers" type="checkbox" class="rounded" />
            <span class="text-sm">{{ t('generator.numbers') }}</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input v-model="useSymbols" type="checkbox" class="rounded" />
            <span class="text-sm">{{ t('generator.symbols') }}</span>
          </label>
        </div>
      </div>

      <!-- Generate button -->
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="generatePassword"
      >
        <RefreshCw class="h-3.5 w-3.5" />
        {{ t('generator.generatePassword') }}
      </button>

      <!-- Generated password display -->
      <div v-if="generatedPassword" class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">{{ t('common.output') }}</label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyPassword"
          >
            <Check v-if="passwordCopied" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ passwordCopied ? t('common.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="font-mono text-sm bg-muted/30 rounded-md p-3 break-all">
          {{ generatedPassword }}
        </div>
      </div>
    </div>

    <!-- UUID tab -->
    <div v-if="activeTab === 'uuid'" class="space-y-4">
      <!-- Options -->
      <div class="rounded-lg border border-border p-4">
        <div class="flex items-center gap-3">
          <label class="text-xs font-medium text-muted-foreground">
            {{ t('generator.count') }}
          </label>
          <select
            v-model.number="uuidCount"
            class="rounded-md border border-border bg-background px-2 py-1 text-xs"
          >
            <option v-for="n in 20" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
      </div>

      <!-- Generate button -->
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="generateUuids"
      >
        <RefreshCw class="h-3.5 w-3.5" />
        {{ t('generator.generateUuid') }}
      </button>

      <!-- Generated UUIDs display -->
      <div v-if="generatedUuids.length > 0" class="rounded-lg border border-border p-4">
        <div class="flex items-center justify-between mb-2">
          <label class="text-xs font-medium text-muted-foreground">{{ t('common.output') }}</label>
          <button
            class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            @click="copyUuids"
          >
            <Check v-if="uuidsCopied" class="h-3 w-3 text-green-500" />
            <Copy v-else class="h-3 w-3" />
            {{ uuidsCopied ? t('common.copied') : t('common.copy') }}
          </button>
        </div>
        <div class="space-y-1">
          <div
            v-for="(uuid, index) in generatedUuids"
            :key="index"
            class="font-mono text-sm bg-muted/30 rounded-md p-2"
          >
            {{ uuid }}
          </div>
        </div>
      </div>
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('generator.feature1') }}</li>
        <li>{{ t('generator.feature2') }}</li>
        <li>{{ t('generator.feature3') }}</li>
        <li>{{ t('generator.feature4') }}</li>
      </ul>
    </div>
  </div>
</template>
