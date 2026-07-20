import { createApp } from 'vue'
import { createHead } from '@unhead/vue/client'
import App from './App.vue'
import router from './router'
import { useI18n } from './i18n'
import './assets/main.css'

const app = createApp(App)
const head = createHead()

// Set initial document language
const { locale } = useI18n()
if (typeof document !== 'undefined') {
  document.documentElement.lang = locale.value
}

app.use(router)
app.use(head)
app.mount('#app')
