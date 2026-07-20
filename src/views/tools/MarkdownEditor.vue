<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useHead } from '@unhead/vue'
import { Copy, Check, Download } from '@lucide/vue'
import ToolPageHeader from '@/components/common/ToolPageHeader.vue'
import { getToolBySlug } from '@/tools/registry'
import { useI18n } from '@/i18n'
import { marked } from 'marked'

const tool = getToolBySlug('markdown')!
const { t } = useI18n()

useHead({
  title: computed(() => `${t(tool.nameKey)} — DevToolkit`),
  meta: computed(() => [
    { name: 'description', content: t(tool.descriptionKey) },
    { name: 'keywords', content: tool.keywords.join(', ') },
  ]),
})

onMounted(() => {
  marked.setOptions({ breaks: true, gfm: true })
})

const editorText = ref(`# Welcome to Markdown Editor

## Features

- **Bold text** and *italic text*
- [Links](https://example.com)
- Code blocks with syntax highlighting

### Code Example

\`\`\`javascript
function greet(name) {
  return \`Hello, \${name}!\`
}
\`\`\`

> This is a blockquote. It can span multiple lines and is useful for highlighting important information.

### Lists

1. First item
2. Second item
3. Third item

- Unordered item
- Another item
- One more item

---

| Feature | Status |
|---------|--------|
| Bold    | ✅     |
| Italic  | ✅     |
| Links   | ✅     |

Enjoy writing Markdown!
`)

const copied = ref(false)

const renderedHtml = computed(() => {
  if (!editorText.value.trim()) return ''
  return marked.parse(editorText.value) as string
})

const wordCount = computed(() => {
  const text = editorText.value.trim()
  if (!text) return 0
  return text.split(/\s+/).filter((w) => w.length > 0).length
})

const lineCount = computed(() => {
  if (!editorText.value) return 0
  return editorText.value.split('\n').length
})

async function copyHtml() {
  const text = renderedHtml.value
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

function downloadHtml() {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Markdown Export</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 2rem; line-height: 1.6; }
    pre { background: #f5f5f5; padding: 1rem; border-radius: 4px; overflow-x: auto; }
    code { background: #f5f5f5; padding: 0.2em 0.4em; border-radius: 3px; }
    blockquote { border-left: 4px solid #ddd; margin: 0; padding-left: 1rem; color: #666; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 0.5rem; text-align: left; }
  </style>
</head>
<body>
${renderedHtml.value}
</body>
</html>`
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'markdown-export.html'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div>
    <ToolPageHeader :title="t(tool.nameKey)" :description="t(tool.descriptionKey)" />

    <!-- Action buttons & stats -->
    <div class="flex flex-wrap items-center gap-2 mb-4">
      <button
        class="inline-flex items-center gap-1.5 rounded-md bg-accent text-accent-foreground px-3 py-1.5 text-sm font-medium hover:bg-accent/90 transition-colors"
        @click="copyHtml"
      >
        <Check v-if="copied" class="h-3.5 w-3.5" />
        <Copy v-else class="h-3.5 w-3.5" />
        {{ copied ? t('common.copied') : t('markdown.copyHtml') }}
      </button>
      <button
        class="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
        @click="downloadHtml"
      >
        <Download class="h-3.5 w-3.5" />
        {{ t('markdown.downloadHtml') }}
      </button>
      <span class="ml-auto text-xs text-muted-foreground">
        {{ wordCount }} {{ t('markdown.words') }} · {{ lineCount }} {{ t('markdown.lines') }}
      </span>
    </div>

    <!-- Editor & Preview panels -->
    <div class="grid gap-4 md:grid-cols-2">
      <!-- Editor -->
      <div class="flex flex-col">
        <label class="text-xs font-medium text-muted-foreground mb-1.5">{{ t('markdown.editor') }}</label>
        <textarea
          v-model="editorText"
          class="flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          :placeholder="t('markdown.editorPlaceholder')"
          spellcheck="false"
        />
      </div>

      <!-- Preview -->
      <div class="flex flex-col">
        <label class="text-xs font-medium text-muted-foreground mb-1.5">{{ t('markdown.preview') }}</label>
        <div
          class="md-preview flex-1 min-h-[300px] rounded-md border border-border bg-muted/30 p-3 text-sm overflow-y-auto"
          v-html="renderedHtml"
        />
      </div>
    </div>

    <!-- HTML Source -->
    <div class="mt-4 flex flex-col">
      <label class="text-xs font-medium text-muted-foreground mb-1.5">{{ t('markdown.html') }}</label>
      <textarea
        :value="renderedHtml"
        readonly
        class="flex-1 min-h-[150px] rounded-md border border-border bg-muted/30 p-3 font-mono text-xs resize-y"
        spellcheck="false"
      />
    </div>

    <!-- Info section -->
    <div class="mt-8 rounded-lg border border-border p-4">
      <h2 class="text-sm font-semibold mb-2">{{ t('common.about') }}</h2>
      <ul class="text-sm text-muted-foreground space-y-1 list-disc list-inside">
        <li>{{ t('markdown.feature1') }}</li>
        <li>{{ t('markdown.feature2') }}</li>
        <li>{{ t('markdown.feature3') }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.md-preview :deep(h1) { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.75rem; margin-top: 1rem; }
.md-preview :deep(h2) { font-size: 1.4rem; font-weight: 600; margin-bottom: 0.5rem; margin-top: 0.75rem; }
.md-preview :deep(h3) { font-size: 1.15rem; font-weight: 600; margin-bottom: 0.5rem; margin-top: 0.5rem; }
.md-preview :deep(p) { margin-bottom: 0.5rem; line-height: 1.7; }
.md-preview :deep(ul),
.md-preview :deep(ol) { margin-bottom: 0.5rem; padding-left: 1.5rem; }
.md-preview :deep(ul) { list-style-type: disc; }
.md-preview :deep(ol) { list-style-type: decimal; }
.md-preview :deep(li) { margin-bottom: 0.25rem; }
.md-preview :deep(code) {
  background: rgba(127, 127, 127, 0.15);
  padding: 0.15em 0.35em;
  border-radius: 3px;
  font-size: 0.875em;
}
.md-preview :deep(pre) {
  background: rgba(127, 127, 127, 0.1);
  padding: 0.75rem;
  border-radius: 0.375rem;
  overflow-x: auto;
  margin-bottom: 0.5rem;
}
.md-preview :deep(pre code) { background: none; padding: 0; }
.md-preview :deep(blockquote) {
  border-left: 3px solid rgba(127, 127, 127, 0.3);
  padding-left: 0.75rem;
  margin-bottom: 0.5rem;
  color: rgba(127, 127, 127, 1);
}
.md-preview :deep(a) { color: var(--accent, #3b82f6); text-decoration: underline; }
.md-preview :deep(hr) { border: none; border-top: 1px solid rgba(127, 127, 127, 0.3); margin: 1rem 0; }
.md-preview :deep(table) { border-collapse: collapse; width: 100%; margin-bottom: 0.5rem; }
.md-preview :deep(th),
.md-preview :deep(td) {
  border: 1px solid rgba(127, 127, 127, 0.3);
  padding: 0.4rem 0.6rem;
  text-align: left;
}
.md-preview :deep(th) { font-weight: 600; background: rgba(127, 127, 127, 0.08); }
.md-preview :deep(img) { max-width: 100%; border-radius: 0.375rem; }
</style>
