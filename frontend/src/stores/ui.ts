import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Period } from '@/types'

const PERIOD_DAYS: Record<Period, number> = {
  '24h': 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
}

const PERIOD_LABEL: Record<Period, string> = {
  '24h': '24ч',
  '7d': '7д',
  '30d': '30д',
  '90d': '90д',
}

export const useUiStore = defineStore('ui', () => {
  const period = ref<Period>('30d')
  const sidebarOpen = ref(false)

  const days = computed(() => PERIOD_DAYS[period.value])
  const label = computed(() => PERIOD_LABEL[period.value])

  function setPeriod(p: Period) {
    period.value = p
  }

  function openSidebar() {
    sidebarOpen.value = true
  }

  function closeSidebar() {
    sidebarOpen.value = false
  }

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value
  }

  return {
    period,
    days,
    label,
    setPeriod,
    sidebarOpen,
    openSidebar,
    closeSidebar,
    toggleSidebar,
  }
})

export { PERIOD_DAYS, PERIOD_LABEL }
