import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/pages/DashboardPage.vue'),
      meta: { title: 'Dashboard' },
    },
    {
      path: '/chats',
      name: 'chats',
      component: () => import('@/pages/ChatsPage.vue'),
      meta: { title: 'Chats' },
    },
    {
      path: '/alerts',
      name: 'alerts',
      component: () => import('@/pages/AlertsPage.vue'),
      meta: { title: 'Alerts' },
    },
    {
      path: '/team-health',
      name: 'team-health',
      component: () => import('@/pages/TeamHealthPage.vue'),
      meta: { title: 'Team Health' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/pages/SettingsPage.vue'),
      meta: { title: 'Settings' },
    },
  ],
})

router.afterEach((to) => {
  const title = (to.meta.title as string | undefined) ?? 'Pulse'
  document.title = `${title} · Pulse`
})

export default router
