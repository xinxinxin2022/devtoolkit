<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Braces, Binary, Clock, Regex, KeyRound, ArrowLeftRight, FileText, ListFilter, Shield, Image, Palette, QrCode, Link } from '@lucide/vue'
import { TOOL_CATEGORIES, getToolsByCategory } from '@/tools/registry'
import type { ToolCategory } from '@/tools/types'
import { useI18n } from '@/i18n'

const { t } = useI18n()
const route = useRoute()

const iconMap: Record<string, typeof Braces> = {
  braces: Braces,
  binary: Binary,
  clock: Clock,
  regex: Regex,
  'key-round': KeyRound,
  'arrow-left-right': ArrowLeftRight,
  'file-text': FileText,
  'list-filter': ListFilter,
  shield: Shield,
  image: Image,
  palette: Palette,
  'qr-code': QrCode,
  link: Link,
}

const categories = computed(() =>
  TOOL_CATEGORIES.map((cat) => ({
    ...cat,
    tools: getToolsByCategory(cat.id as ToolCategory),
  })),
)
</script>

<template>
  <nav class="py-4 px-3 overflow-y-auto" :aria-label="t('tools.sidebarLabel')">
    <div v-for="cat in categories" :key="cat.id" class="mb-4">
      <h3 class="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">
        {{ t(cat.labelKey) }}
      </h3>
      <ul class="space-y-0.5">
        <li v-for="tool in cat.tools" :key="tool.id">
          <RouterLink
            :to="`/tools/${tool.slug}`"
            class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted transition-colors"
            :class="route.params.slug === tool.slug ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground'"
          >
            <component :is="iconMap[tool.icon] || Braces" class="h-4 w-4 shrink-0" />
            <span class="truncate">{{ t(tool.nameKey) }}</span>
          </RouterLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
