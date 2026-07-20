<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { Search, X } from '@lucide/vue'
import { getAllToolSearchItems } from '@/tools/registry'
import { useI18n } from '@/i18n'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const router = useRouter()
const { t, locale } = useI18n()
const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const allItems = getAllToolSearchItems()

const filtered = computed(() => {
  const q = query.value.toLowerCase().trim()
  if (!q) return allItems
  return allItems.filter((item) => {
    const name = t(item.nameKey).toLowerCase()
    const desc = t(item.descriptionKey).toLowerCase()
    const nameEn = item.name.toLowerCase()
    const descEn = item.description.toLowerCase()
    const nameMatch = name.includes(q) || nameEn.includes(q)
    const descMatch = desc.includes(q) || descEn.includes(q)
    const keywordMatch = item.keywords.some((k) => k.includes(q) || q.includes(k))
    return nameMatch || descMatch || keywordMatch
  })
})

watch(() => props.open, async (isOpen) => {
  if (isOpen) {
    query.value = ''
    selectedIndex.value = 0
    await nextTick()
    inputRef.value?.focus()
  }
})

watch(query, () => {
  selectedIndex.value = 0
})

function selectItem(item: typeof allItems[number]) {
  router.push(`/tools/${item.slug}`)
  emit('close')
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    selectedIndex.value = Math.min(selectedIndex.value + 1, filtered.value.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
  } else if (e.key === 'Enter' && filtered.value[selectedIndex.value]) {
    e.preventDefault()
    selectItem(filtered.value[selectedIndex.value])
  } else if (e.key === 'Escape') {
    emit('close')
  }
}

// Global Cmd+K / Ctrl+K listener
function onGlobalKeyDown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault()
    if (props.open) {
      emit('close')
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('keydown', onGlobalKeyDown)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="cmdk">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
        @keydown.esc="emit('close')"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="emit('close')" />

        <!-- Dialog -->
        <div
          class="relative w-full max-w-lg rounded-lg border border-border bg-card shadow-lg overflow-hidden"
          @keydown="onKeyDown"
        >
          <!-- Search input -->
          <div class="flex items-center border-b px-3">
            <Search class="h-4 w-4 shrink-0 text-muted-foreground mr-2" />
            <input
              ref="inputRef"
              v-model="query"
              type="text"
              :placeholder="t('cmdk.placeholder')"
              class="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              autocomplete="off"
              spellcheck="false"
            />
            <button
              v-if="query"
              class="p-1 rounded hover:bg-muted transition-colors"
              @click="query = ''"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <!-- Results -->
          <div class="max-h-72 overflow-y-auto p-2">
            <div v-if="filtered.length === 0" class="py-8 text-center text-sm text-muted-foreground">
              {{ t('cmdk.noResults') }}
            </div>
            <ul>
              <li
                v-for="(item, index) in filtered"
                :key="item.id"
                class="flex items-center gap-3 rounded-md px-3 py-2.5 cursor-pointer transition-colors"
                :class="index === selectedIndex ? 'bg-muted' : 'hover:bg-muted/50'"
                @click="selectItem(item)"
                @mouseenter="selectedIndex = index"
              >
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium">{{ t(item.nameKey) }}</div>
                  <div class="text-xs text-muted-foreground truncate">{{ t(item.descriptionKey) }}</div>
                </div>
                <kbd v-if="index === selectedIndex" class="text-xs text-muted-foreground">↵</kbd>
              </li>
            </ul>
          </div>

          <!-- Footer hint -->
          <div class="border-t px-3 py-2 flex items-center gap-4 text-xs text-muted-foreground">
            <span><kbd class="border rounded px-1 py-0.5 text-[10px]">↑↓</kbd> {{ t('cmdk.navigate') }}</span>
            <span><kbd class="border rounded px-1 py-0.5 text-[10px]">↵</kbd> {{ t('cmdk.select') }}</span>
            <span><kbd class="border rounded px-1 py-0.5 text-[10px]">Esc</kbd> {{ t('cmdk.close') }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cmdk-enter-active,
.cmdk-leave-active {
  transition: opacity 0.15s ease;
}
.cmdk-enter-from,
.cmdk-leave-to {
  opacity: 0;
}
</style>
