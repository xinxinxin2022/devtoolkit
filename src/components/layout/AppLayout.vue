<script setup lang="ts">
import { ref, watch, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from './AppHeader.vue'
import AppSidebar from './AppSidebar.vue'
import AppFooter from './AppFooter.vue'

const CmdPalette = defineAsyncComponent(() => import('@/components/cmdk/CmdPalette.vue'))

const route = useRoute()
const sidebarOpen = ref(false)
const commandOpen = ref(false)

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}

function openCommand() {
  commandOpen.value = true
}

function closeCommand() {
  commandOpen.value = false
}

// Close sidebar on route change (mobile)
watch(() => route.path, () => {
  sidebarOpen.value = false
})
</script>

<template>
  <div class="relative flex min-h-screen flex-col">
    <AppHeader
      :sidebar-open="sidebarOpen"
      @toggle-sidebar="toggleSidebar"
      @open-command="openCommand"
    />

    <div class="flex flex-1">
      <!-- Sidebar (desktop: always visible) -->
      <aside class="w-64 shrink-0 border-r overflow-y-auto hidden md:block">
        <AppSidebar />
      </aside>

      <!-- Mobile sidebar overlay -->
      <Transition name="fade">
        <div
          v-if="sidebarOpen"
          class="fixed inset-0 z-30 md:hidden"
          @click.self="sidebarOpen = false"
        >
          <div class="absolute inset-0 bg-black/50" />
          <aside class="relative w-64 h-full bg-background border-r overflow-y-auto">
            <AppSidebar />
          </aside>
        </div>
      </Transition>

      <!-- Main content -->
      <main class="flex-1 overflow-auto">
        <div class="max-w-5xl mx-auto px-4 md:px-6 py-6 md:py-8">
          <slot />
        </div>
      </main>
    </div>

    <AppFooter />

    <!-- Command Palette -->
    <CmdPalette :open="commandOpen" @close="closeCommand" />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
