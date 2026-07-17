import type { ToolMeta, ToolCategoryInfo } from './types'

export const TOOL_CATEGORIES: ToolCategoryInfo[] = [
  { id: 'developer', label: 'Developer', description: 'Essential dev utilities' },
  { id: 'text', label: 'Text & Data', description: 'Text and data processing tools' },
  { id: 'media', label: 'Media & Visual', description: 'Image, color, and visual tools' },
]

export const tools: ToolMeta[] = [
  // ─── Developer Tools ──────────────────────────────────────────────────────
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    slug: 'json-formatter',
    description: 'Format, validate, and compress JSON data with syntax highlighting and error detection.',
    keywords: ['json', 'format', 'validate', 'beautify', 'compress', 'pretty print'],
    category: 'developer',
    icon: 'braces',
    component: () => import('@/views/tools/JsonFormatter.vue'),
  },
  {
    id: 'base64',
    name: 'Base64 Encoder/Decoder',
    slug: 'base64',
    description: 'Encode text or images to Base64, or decode Base64 strings back to text/images.',
    keywords: ['base64', 'encode', 'decode', 'image', 'text', 'binary'],
    category: 'developer',
    icon: 'binary',
    component: () => import('@/views/tools/Base64Tool.vue'),
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    slug: 'timestamp',
    description: 'Convert between Unix timestamps and human-readable dates across timezones.',
    keywords: ['timestamp', 'unix', 'date', 'time', 'epoch', 'convert', 'timezone'],
    category: 'developer',
    icon: 'clock',
    component: () => import('@/views/tools/TimestampConverter.vue'),
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    slug: 'regex-tester',
    description: 'Test regular expressions in real-time with match highlighting and detailed match info.',
    keywords: ['regex', 'regular expression', 'pattern', 'match', 'test', 'grep'],
    category: 'developer',
    icon: 'regex',
    component: () => import('@/views/tools/RegexTester.vue'),
  },
  {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    slug: 'jwt-decoder',
    description: 'Decode and inspect JSON Web Tokens — view header, payload, and signature details.',
    keywords: ['jwt', 'json web token', 'decode', 'token', 'auth', 'header', 'payload'],
    category: 'developer',
    icon: 'key-round',
    component: () => import('@/views/tools/JwtDecoder.vue'),
  },

  // ─── Text & Data Tools ────────────────────────────────────────────────────
  {
    id: 'data-converter',
    name: 'Data Format Converter',
    slug: 'data-converter',
    description: 'Convert data between JSON, YAML, XML, and CSV formats instantly.',
    keywords: ['json', 'yaml', 'xml', 'csv', 'convert', 'transform', 'data'],
    category: 'text',
    icon: 'arrow-left-right',
    component: () => import('@/views/tools/DataConverter.vue'),
  },
  {
    id: 'markdown',
    name: 'Markdown Editor',
    slug: 'markdown',
    description: 'Write Markdown with real-time preview. Export as HTML or copy rendered output.',
    keywords: ['markdown', 'md', 'editor', 'preview', 'html', 'render'],
    category: 'text',
    icon: 'file-text',
    component: () => import('@/views/tools/MarkdownEditor.vue'),
  },
  {
    id: 'text-dedup',
    name: 'Text Deduplicator & Cleaner',
    slug: 'text-dedup',
    description: 'Remove duplicate lines, sort text, trim whitespace, and clean up messy text data.',
    keywords: ['text', 'deduplicate', 'remove duplicates', 'sort', 'clean', 'trim', 'unique'],
    category: 'text',
    icon: 'list-filter',
    component: () => import('@/views/tools/TextDedup.vue'),
  },
  {
    id: 'generator',
    name: 'Password & UUID Generator',
    slug: 'generator',
    description: 'Generate strong random passwords and UUIDs (v4) with customizable options.',
    keywords: ['password', 'uuid', 'generate', 'random', 'secure', 'token'],
    category: 'text',
    icon: 'shield',
    component: () => import('@/views/tools/Generator.vue'),
  },

  // ─── Media & Visual Tools ─────────────────────────────────────────────────
  {
    id: 'image-compressor',
    name: 'Image Compressor & Converter',
    slug: 'image-compressor',
    description: 'Compress images and convert between PNG, JPG, and WebP formats in your browser.',
    keywords: ['image', 'compress', 'resize', 'convert', 'png', 'jpg', 'webp', 'optimize'],
    category: 'media',
    icon: 'image',
    component: () => import('@/views/tools/ImageCompressor.vue'),
  },
  {
    id: 'color-converter',
    name: 'Color Converter',
    slug: 'color-converter',
    description: 'Convert colors between HEX, RGB, HSL, and OKLCH formats with a visual picker.',
    keywords: ['color', 'hex', 'rgb', 'hsl', 'picker', 'palette', 'convert'],
    category: 'media',
    icon: 'palette',
    component: () => import('@/views/tools/ColorConverter.vue'),
  },
  {
    id: 'qr-generator',
    name: 'QR Code Generator',
    slug: 'qr-generator',
    description: 'Generate QR codes for URLs, text, WiFi, emails, and more. Download as PNG or SVG.',
    keywords: ['qr', 'qrcode', 'generate', 'scan', 'barcode'],
    category: 'media',
    icon: 'qr-code',
    component: () => import('@/views/tools/QrGenerator.vue'),
  },
  {
    id: 'url-codec',
    name: 'URL Encoder/Decoder',
    slug: 'url-codec',
    description: 'Encode or decode URLs and parse URL components (protocol, host, path, query, hash).',
    keywords: ['url', 'encode', 'decode', 'parse', 'percent encoding', 'query string'],
    category: 'media',
    icon: 'link',
    component: () => import('@/views/tools/UrlCodec.vue'),
  },
]

export function getToolBySlug(slug: string): ToolMeta | undefined {
  return tools.find((t) => t.slug === slug)
}

export function getToolsByCategory(category: ToolMeta['category']): ToolMeta[] {
  return tools.filter((t) => t.category === category)
}

export function getAllToolSearchItems() {
  return tools.map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    keywords: t.keywords,
    slug: t.slug,
    icon: t.icon,
    category: t.category,
  }))
}
