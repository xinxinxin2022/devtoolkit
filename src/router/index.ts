import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { tools } from '@/tools/registry'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home.vue'),
  },
  ...tools.map(
    (tool): RouteRecordRaw => ({
      path: `/tools/${tool.slug}`,
      name: tool.id,
      component: tool.component,
      meta: {
        toolId: tool.id,
        toolNameKey: tool.nameKey,
        toolDescriptionKey: tool.descriptionKey,
      },
    }),
  ),
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFound.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
})

export default router
