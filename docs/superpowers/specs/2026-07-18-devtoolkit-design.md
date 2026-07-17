# DevToolkit Design Specification

**Date:** 2026-07-18
**Project:** DevToolkit — All-in-One Pure Frontend Web Tools
**Status:** Active

---

## 1. Overview

DevToolkit is a privacy-first, zero-server web tools platform that provides 13 developer utilities running entirely in the browser. Built with Vue 3, TypeScript, and Tailwind CSS, it delivers a minimal Vercel-inspired UI with full static deployment to GitHub Pages, Vercel, or Netlify.

**Core Value Proposition:** Professional developer tools that never transmit user data to any server. Every computation happens locally in the user's browser.

---

## 2. Technical Architecture

### 2.1 Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| Framework | Vue 3 | ^3.4 | Composition API + `<script setup lang="ts">` |
| Build Tool | Vite | ^5.x | Fast dev server + static build |
| Language | TypeScript | ^5.x | Type safety across all components |
| Styling | Tailwind CSS | ^3.4 | Utility-first CSS |
| UI Components | shadcn-vue | latest | Accessible, customizable components |
| Routing | Vue Router | ^4.x | History mode for clean URLs |
| SEO | @unhead/vue | ^1.x | Per-page meta tags |
| Package Manager | pnpm | ^8.x | Fast, disk-efficient |
| Deployment | Static HTML/CSS/JS | — | Zero-server hosting |

### 2.2 Architecture: SPA + History Router (Approach B)

- **Router Mode:** History mode (`createWebHistory`) for clean URLs (`/tools/json-formatter`)
- **Meta Tags:** `@unhead/vue` sets `<title>`, `<meta description>`, `<h1>` dynamically per route
- **SEO:** Google's crawler executes JavaScript and indexes dynamic meta tags
- **Deployment Targets:**
  - Vercel/Netlify: Auto-detect Vite SPA, handle routing automatically
  - GitHub Pages: `404.html` redirect script preserves SPA routes

### 2.3 Project Structure

```
devtoolkit/
├── docs/superpowers/specs/     # Design documentation
├── public/                      # Static assets
├── src/
│   ├── assets/                  # Global CSS, images
│   ├── components/              # Shared components
│   │   ├── layout/             # Header, Footer, Sidebar
│   │   ├── ui/                 # shadcn-vue components
│   │   └── common/             # Shared UI elements
│   ├── composables/            # Vue composables (hooks)
│   ├── lib/                    # Utility functions
│   ├── router/                 # Vue Router configuration
│   ├── tools/                  # Tool registry and types
│   ├── views/                  # Page-level components
│   │   ├── Home.vue
│   │   ├── tools/             # Individual tool pages
│   │   └── NotFound.vue
│   ├── App.vue
│   └── main.ts
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

### 2.4 Tool Registry Pattern

All tools are registered in a central registry (`src/tools/registry.ts`) with metadata:

```typescript
interface ToolMeta {
  id: string;
  name: string;
  slug: string;          // URL path segment
  description: string;   // SEO description
  keywords: string[];    // SEO keywords
  category: 'developer' | 'text' | 'media';
  icon: string;          // Lucide icon name
  component: () => Promise<Component>;  // Lazy import
}
```

This registry drives:
- Route generation
- Navigation/sidebar
- Cmd+K search index
- Homepage tool cards
- SEO metadata

---

## 3. Feature Specification

### 3.1 Tool List (13 Tools)

**Developer Tools (5):**
1. `/tools/json-formatter` — JSON Formatter & Validator
2. `/tools/base64` — Base64 Encoder/Decoder
3. `/tools/timestamp` — Timestamp Converter
4. `/tools/regex-tester` — Regex Tester
5. `/tools/jwt-decoder` — JWT Decoder

**Text & Data Tools (4):**
6. `/tools/data-converter` — Data Converter (JSON/YAML/XML/CSV)
7. `/tools/markdown` — Markdown Editor
8. `/tools/text-dedup` — Text Deduplicator & Cleaner
9. `/tools/generator` — Password & UUID Generator

**Media & Visual Tools (4):**
10. `/tools/image-compressor` — Image Compressor & Converter
11. `/tools/color-converter` — Color Converter
12. `/tools/qr-generator` — QR Code Generator
13. `/tools/url-codec` — URL Encoder/Decoder

### 3.2 Core Features

**Privacy-First Computation:**
- All processing in browser via JavaScript APIs
- No network requests for tool logic
- Image processing via Web Workers (non-blocking)

**Responsive Design:**
- Mobile-first breakpoints: `sm:`, `md:`, `lg:`, `xl:`
- Collapsible sidebar on mobile
- Touch-friendly controls

**Dark/Light Theme:**
- System preference detection (`prefers-color-scheme`)
- Manual toggle with persistence (`localStorage`)
- Smooth transition animation

**Cmd+K Command Palette:**
- Global keyboard shortcut (Cmd+K / Ctrl+K)
- Search tools by name, description, or keywords
- Fuzzy matching
- Keyboard navigation (↑↓ Enter Esc)

**SEO Per Tool:**
- Dynamic `<title>`: `{Tool Name} - DevToolkit`
- `<meta name="description">` from tool registry
- `<h1>` heading on each tool page
- Canonical URL

### 3.3 Design System: Minimal / Vercel-Style

**Color Palette:**
- Light: White background, neutral gray borders, black text
- Dark: Near-black background, subtle borders, white text
- Accent: Single brand color for primary actions

**Typography:**
- System font stack for UI
- Monospace for code/data display

**Components:**
- Subtle borders (1px, neutral color)
- Rounded corners (6-8px)
- Generous whitespace
- Icon + label navigation

---

## 4. Deployment Strategy

### 4.1 Build Output

```bash
pnpm build  # → dist/ directory with static files
```

Output: `index.html`, `assets/*.js`, `assets/*.css`, per-tool chunks (lazy loaded)

### 4.2 Vercel Deployment

```bash
# Push to GitHub
git push origin main

# Import project in Vercel dashboard
# Auto-detected: Vite framework
# Build command: pnpm build
# Output directory: dist
```

### 4.3 GitHub Pages Deployment

GitHub Actions workflow (`.github/workflows/deploy.yml`):
- Trigger: push to `main`
- Steps: checkout → setup pnpm → install → build → deploy to `gh-pages`
- Includes `404.html` for SPA route handling

### 4.4 Netlify Deployment

```bash
# Connect GitHub repo in Netlify dashboard
# Build command: pnpm build
# Publish directory: dist
# Add _redirects file for SPA fallback
```

---

## 5. Performance Targets

- **Lighthouse Score:** >90 across all metrics
- **First Contentful Paint:** <1.5s
- **Time to Interactive:** <2s
- **Bundle Size:** <200KB gzipped (initial load)
- **Per-tool chunks:** <50KB each (lazy loaded)

---

## 6. Non-Goals (YAGNI)

- Server-side rendering (SSR)
- User accounts / authentication
- Analytics / tracking
- API integrations
- Multi-language i18n (English only for v1)
- Browser extension

---

## 7. Success Criteria

1. All 13 tools functional with client-side-only computation
2. Deployable to Vercel/Netlify/GitHub Pages with zero backend
3. Lighthouse score >90
4. Responsive on mobile, tablet, desktop
5. Cmd+K search finds any tool in <100ms
6. Dark/Light theme persists across sessions
