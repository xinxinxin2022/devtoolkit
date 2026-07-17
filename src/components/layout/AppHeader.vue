<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Menu, X, Sun, Moon, Search, Code2 } from '@lucide/vue'
import { useTheme } from '@/composables/useTheme'

const { theme, toggle } = useTheme()

const props = defineProps<{
  sidebarOpen: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-sidebar'): void
  (e: 'open-command'): void
}>()
</script>

<template>
  <header class="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="flex h-14 items-center px-4 md:px-6">
      <!-- Mobile menu toggle -->
      <button
        class="mr-2 md:hidden inline-flex items-center justify-center rounded-md h-9 w-9 hover:bg-muted transition-colors"
        @click="emit('toggle-sidebar')"
        :aria-label="props.sidebarOpen ? 'Close menu' : 'Open menu'"
      >
        <X v-if="props.sidebarOpen" class="h-5 w-5" />
        <Menu v-else class="h-5 w-5" />
      </button>

      <!-- Logo -->
      <RouterLink to="/" class="flex items-center gap-2 font-semibold text-lg mr-6 shrink-0">
        <Code2 class="h-5 w-5 text-accent" />
        <span>DevToolkit</span>
      </RouterLink>

      <!-- Spacer -->
      <div class="flex-1" />

      <!-- Search + Theme -->
      <div class="flex items-center gap-2">
        <button
          class="inline-flex items-center gap-2 rounded-md border border-border h-9 px-3 text-sm text-muted-foreground hover:bg-muted transition-colors"
          @click="emit('open-command')"
          aria-label="Search tools (Cmd+K)"
        >
          <Search class="h-4 w-4" />
          <span class="hidden sm:inline">Search tools...</span>
          <kbd class="hidden sm:inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-mono">
            <span class="text-[10px]">⌘</span>K
          </kbd>
        </button>

        <button
          class="inline-flex items-center justify-center rounded-md h-9 w-9 hover:bg-muted transition-colors"
          @click="toggle"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          <Moon v-if="theme === 'light'" class="h-4 w-4" />
          <Sun v-else class="h-4 w-4" />
        </button>
      </div>
    </div>
  </header>
</template>
