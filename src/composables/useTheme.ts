import { ref, computed } from 'vue'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'devtoolkit-theme'

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref<Theme>(getInitialTheme())

function applyTheme(t: Theme) {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(t)
}

// Apply on init
applyTheme(theme.value)

export function useTheme() {
  const isDark = computed(() => theme.value === 'dark')

  function toggle() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    applyTheme(theme.value)
    localStorage.setItem(STORAGE_KEY, theme.value)
  }

  function setTheme(t: Theme) {
    theme.value = t
    applyTheme(t)
    localStorage.setItem(STORAGE_KEY, t)
  }

  return { theme, isDark, toggle, setTheme }
}
