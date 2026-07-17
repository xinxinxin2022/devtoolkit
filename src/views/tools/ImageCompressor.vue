<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { getToolBySlug } from '@/tools/registry'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'

const tool = getToolBySlug('image-compressor')!

useHead({
  title: `${tool.name} — DevToolkit`,
  meta: [
    { name: 'description', content: tool.description },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ],
})
</script>

<template>
  <div>
    <ToolPageHeader :title="tool.name" :description="tool.description" />
    <div class="flex flex-col items-center justify-center py-20 text-center border border-border rounded-lg bg-muted/20">
      <p class="text-muted-foreground mb-2">{{ tool.description }}</p>
      <p class="text-sm text-muted-foreground/70">This tool is coming soon.</p>
    </div>
  </div>
</template>
