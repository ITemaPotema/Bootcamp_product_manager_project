import { createRouter, createWebHistory } from 'vue-router'
import { i18n } from '@/i18n'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/pages/DashboardPage.vue'),
      meta: { titleKey: 'nav.dashboard' },
    },
    {
      path: '/chats',
      name: 'chats',
      component: () => import('@/pages/ChatsPage.vue'),
      meta: { titleKey: 'nav.chats' },
    },
    {
      path: '/alerts',
      name: 'alerts',
      component: () => import('@/pages/AlertsPage.vue'),
      meta: { titleKey: 'nav.alerts' },
    },
    {
      path: '/team-health',
      name: 'team-health',
      component: () => import('@/pages/TeamHealthPage.vue'),
      meta: { titleKey: 'nav.teamHealth' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/pages/SettingsPage.vue'),
      meta: { titleKey: 'nav.settings' },
    },
  ],
})

router.afterEach((to) => {
  const titleKey = (to.meta.titleKey as string | undefined) ?? 'nav.dashboard'
  const title = i18n.global.t(titleKey)
  document.title = `${title} · ПомогИИ`
})

export default router
