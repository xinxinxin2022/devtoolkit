# DevToolkit

Free, privacy-first online developer tools. All processing happens entirely in your browser — no data is ever sent to any server.

## 🚀 Features

- **13 Developer Tools** — JSON formatter, Base64 encoder/decoder, timestamp converter, regex tester, JWT decoder, data format converter, Markdown editor, text deduplicator, password/UUID generator, image compressor, color converter, QR code generator, URL encoder/decoder
- **Privacy-First** — All computation happens locally in your browser
- **No Server Required** — Pure static site, deployable anywhere
- **Dark/Light Theme** — System preference detection with manual toggle
- **Responsive** — Works on desktop, tablet, and mobile
- **Cmd+K Search** — Quick-access command palette for all tools
- **SEO Optimized** — Each tool has its own URL and meta tags

## 🛠️ Tech Stack

- Vue 3 (Composition API + `<script setup>`)
- TypeScript
- Vite
- Tailwind CSS v4
- shadcn-vue components
- Vue Router 4 (history mode)
- @unhead/vue (SEO)

## 📦 Getting Started

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

## 🌐 Deployment

### Vercel (Recommended)

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Framework auto-detected as Vite
4. Done! Zero config needed.

### Netlify

1. Push to GitHub
2. Connect repo in [Netlify](https://netlify.com)
3. Build command: `pnpm build`
4. Publish directory: `dist`
5. Done!

### GitHub Pages

1. Push to GitHub
2. Go to Settings → Pages
3. Under "Build and deployment", select "GitHub Actions"
4. The included workflow (`.github/workflows/deploy.yml`) will build and deploy automatically
5. Your site will be live at `https://<username>.github.io/<repo-name>/`

## 📁 Project Structure

```
devtoolkit/
├── src/
│   ├── components/       # Shared components
│   │   ├── layout/       # Header, Sidebar, Footer
│   │   ├── cmdk/         # Command palette
│   │   └── common/       # Shared UI elements
│   ├── composables/      # Vue composables
│   ├── lib/              # Utility functions
│   ├── router/           # Vue Router config
│   ├── tools/            # Tool registry & types
│   ├── views/            # Page components
│   │   └── tools/        # Individual tool pages
│   ├── App.vue
│   └── main.ts
├── public/               # Static assets
├── vite.config.ts
└── package.json
```

## 📄 License

MIT
