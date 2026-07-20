<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHead } from '@unhead/vue'
import { Regex, AlertCircle } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'

const tool = getToolBySlug('regex-tester')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

const pattern = ref('')
const flagG = ref(true)
const flagI = ref(false)
const flagM = ref(false)
const flagS = ref(false)
const flagU = ref(false)
const testString = ref('')

const flags = computed(() => {
  let f = ''
  if (flagG.value) f += 'g'
  if (flagI.value) f += 'i'
  if (flagM.value) f += 'm'
  if (flagS.value) f += 's'
  if (flagU.value) f += 'u'
  return f
})

interface MatchResult {
  value: string
  index: number
  groups: string[]
}

const regexResult = computed(() => {
  if (!pattern.value || !testString.value) {
    return { valid: false, error: null, matches: [], highlighted: [] }
  }

  try {
    const regex = new RegExp(pattern.value, flags.value)
    const matches: MatchResult[] = []

    if (flags.value.includes('g')) {
      let match
      while ((match = regex.exec(testString.value)) !== null) {
        matches.push({
          value: match[0],
          index: match.index,
          groups: match.slice(1),
        })
        if (match.index === regex.lastIndex) {
          regex.lastIndex++
        }
      }
    } else {
      const match = regex.exec(testString.value)
      if (match) {
        matches.push({
          value: match[0],
          index: match.index,
          groups: match.slice(1),
        })
      }
    }

    // Create highlighted segments
    const highlighted: Array<{ text: string; isMatch: boolean }> = []
    let lastIndex = 0

    for (const match of matches) {
      if (match.index > lastIndex) {
        highlighted.push({
          text: testString.value.slice(lastIndex, match.index),
          isMatch: false,
        })
      }
      highlighted.push({
        text: match.value,
        isMatch: true,
      })
      lastIndex = match.index + match.value.length
    }

    if (lastIndex < testString.value.length) {
      highlighted.push({
        text: testString.value.slice(lastIndex),
        isMatch: false,
      })
    }

    return { valid: true, error: null, matches, highlighted }
  } catch (e) {
    return { valid: false, error: t('regex.invalidPattern'), matches: [], highlighted: [] }
  }
})
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Pattern and flags -->
    <div class="space-y-3 mb-4">
      <div>
        <label class="text-xs font-medium text-muted-foreground mb-1.5 block">
          {{ t('regex.pattern') }}
        </label>
        <input
          v-model="pattern"
          type="text"
          class="w-full rounded-md border border-border bg-muted/30 p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('regex.patternPlaceholder')"
          spellcheck="false"
        />
      </div>

      <div>
        <label class="text-xs font-medium text-muted-foreground mb-1.5 block">
          {{ t('regex.flags') }}
        </label>
        <div class="flex gap-3">
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="flagG" type="checkbox" class="rounded" />
            <span class="text-sm font-mono">g</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="flagI" type="checkbox" class="rounded" />
            <span class="text-sm font-mono">i</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="flagM" type="checkbox" class="rounded" />
            <span class="text-sm font-mono">m</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="flagS" type="checkbox" class="rounded" />
            <span class="text-sm font-mono">s</span>
          </label>
          <label class="flex items-center gap-1.5 cursor-pointer">
            <input v-model="flagU" type="checkbox" class="rounded" />
            <span class="text-sm font-mono">u</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Test string -->
    <div class="mb-4">
      <label class="text-xs font-medium text-muted-foreground mb-1.5 block">
        {{ t('regex.testString') }}
      </label>
      <textarea
        v-model="testString"
        class="flex-1 min-h-[150px] w-full rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
        :placeholder="t('regex.testPlaceholder')"
        spellcheck="false"
      />
    </div>

    <!-- Error message -->
    <div
      v-if="regexResult.error"
      class="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <AlertCircle class="h-4 w-4" />
      {{ regexResult.error }}
    </div>

    <!-- Highlighted result -->
    <div v-if="regexResult.valid && regexResult.highlighted.length > 0" class="mb-4">
      <label class="text-xs font-medium text-muted-foreground mb-1.5 block">
        {{ t('regex.matches') }}
      </label>
      <div class="rounded-md border border-border bg-muted/30 p-3 font-mono text-sm whitespace-pre-wrap break-all">
        <template v-for="(segment, idx) in regexResult.highlighted" :key="idx">
          <span
            v-if="segment.isMatch"
            class="bg-accent/20 border-b-2 border-accent"
          >{{ segment.text }}</span>
          <span v-else>{{ segment.text }}</span>
        </template>
      </div>
    </div>

    <!-- Match details -->
    <div v-if="regexResult.valid && regexResult.matches.length > 0" class="mb-4">
      <label class="text-xs font-medium text-muted-foreground mb-2 block">
        {{ t('regex.matchCount', [regexResult.matches.length]) }}
      </label>
      <div class="space-y-2">
        <div
          v-for="(match, idx) in regexResult.matches"
          :key="idx"
          class="rounded-lg border border-border p-3"
        >
          <div class="flex items-start justify-between gap-2 mb-2">
            <div class="flex-1">
              <div class="text-xs text-muted-foreground mb-1">{{ t('regex.value') }}</div>
              <div class="font-mono text-sm bg-muted/30 rounded px-2 py-1 break-all">
                {{ match.value }}
              </div>
            </div>
            <div class="min-w-[80px]">
              <div class="text-xs text-muted-foreground mb-1">{{ t('regex.index') }}</div>
              <div class="font-mono text-sm bg-muted/30 rounded px-2 py-1">
                {{ match.index }}
              </div>
            </div>
          </div>
          <div v-if="match.groups.length > 0">
            <div class="text-xs text-muted-foreground mb-1">{{ t('regex.groups') }}</div>
            <div class="space-y-1">
              <div
                v-for="(group, gIdx) in match.groups"
                :key="gIdx"
                class="font-mono text-xs bg-muted/30 rounded px-2 py-1 break-all"
              >
                <span class="text-muted-foreground">{{ gIdx + 1 }}:</span> {{ group }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- No matches message -->
    <div
      v-if="regexResult.valid && regexResult.matches.length === 0 && testString"
      class="mb-4 text-sm text-muted-foreground"
    >
      {{ t('regex.noMatches') }}
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('regex.feature1') }}</li>
        <li>{{ t('regex.feature2') }}</li>
        <li>{{ t('regex.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>
