<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import { Braces, Binary, Clock, Regex, KeyRound, ArrowLeftRight, FileText, ListFilter, Shield, Image, Palette, QrCode, Link, Code2 } from '@lucide/vue'
import { TOOL_CATEGORIES, getToolsByCategory } from '@/tools/registry'
import type { ToolCategory } from '@/tools/types'

useHead({
  title: 'DevToolkit — Free Online Developer Tools',
  meta: [
    {
      name: 'description',
      content: 'All-in-one developer tools running entirely in your browser. Privacy-first, no server, no tracking. JSON formatter, Base64 encoder, regex tester, and more.',
    },
  ],
})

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

const categories = TOOL_CATEGORIES.map((cat) => ({
  ...cat,
  tools: getToolsByCategory(cat.id as ToolCategory),
}))
</script>

<template>
  <div>
    <!-- Hero -->
    <div class="text-center py-10 md:py-16">
      <div class="flex items-center justify-center gap-2 mb-4">
        <Code2 class="h-8 w-8 text-accent" />
        <h1 class="text-3xl md:text-4xl font-bold tracking-tight">DevToolkit</h1>
      </div>
      <p class="text-muted-foreground max-w-xl mx-auto text-base md:text-lg">
        Free, privacy-first developer tools. All processing happens in your browser — nothing is sent to any server.
      </p>
      <p class="text-muted-foreground text-sm mt-2">
        Press <kbd class="border rounded px-1.5 py-0.5 text-xs font-mono">⌘K</kbd> to search
      </p>
    </div>

    <!-- Tool categories -->
    <div v-for="cat in categories" :key="cat.id" class="mb-10">
      <div class="mb-4">
        <h2 class="text-lg font-semibold">{{ cat.label }}</h2>
        <p class="text-sm text-muted-foreground">{{ cat.description }}</p>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <RouterLink
          v-for="tool in cat.tools"
          :key="tool.id"
          :to="`/tools/${tool.slug}`"
          class="group flex items-start gap-3 rounded-lg border border-border p-4 hover:border-accent hover:shadow-sm transition-all"
        >
          <div class="flex items-center justify-center rounded-md bg-muted group-hover:bg-accent/10 h-9 w-9 shrink-0 transition-colors">
            <component :is="iconMap[tool.icon] || Braces" class="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-medium group-hover:text-accent transition-colors">{{ tool.name }}</h3>
            <p class="text-xs text-muted-foreground mt-0.5 line-clamp-2">{{ tool.description }}</p>
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>
