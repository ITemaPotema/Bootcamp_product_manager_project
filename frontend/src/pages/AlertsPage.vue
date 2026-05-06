<script setup lang="ts">
import { computed, ref } from 'vue'
import { Download } from 'lucide-vue-next'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import PageHeading from '@/components/PageHeading.vue'
import AlertsFeed from '@/components/dashboard/AlertsFeed.vue'
import AlertsBreakdown from '@/components/dashboard/AlertsBreakdown.vue'
import { useMockStore } from '@/stores/mock'
import { downloadJSON, timestampSlug } from '@/lib/export'
import type { AlertType } from '@/types'

const store = useMockStore()

const filter = ref<AlertType | 'all'>('all')

const filtered = computed(() => {
  if (filter.value === 'all') return store.alerts
  return store.alerts.filter((a) => a.type === filter.value)
})

const filters: { id: AlertType | 'all'; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'nda_leak', label: 'NDA' },
  { id: 'secret_leak', label: 'Секреты' },
  { id: 'toxic', label: 'Токсичность' },
  { id: 'conflict', label: 'Конфликты' },
  { id: 'burnout', label: 'Выгорание' },
  { id: 'praise', label: 'Похвала' },
  { id: 'decision', label: 'Решения' },
]

function exportAlerts() {
  downloadJSON(`pulse-alerts-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    filter: filter.value,
    count: filtered.value.length,
    breakdown: store.alertsBreakdown,
    alerts: filtered.value,
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Alerts"
      title="Лента инцидентов"
      description="Все события за последние 7 дней. NDA-утечки удаляются автоматически, остальные — на усмотрение менеджера."
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="exportAlerts">
          <Download class="size-4" />
          Экспорт
        </Button>
      </template>
    </PageHeading>

    <div class="flex flex-wrap gap-2">
      <Button
        v-for="f in filters"
        :key="f.id"
        :variant="filter === f.id ? 'default' : 'outline'"
        size="sm"
        @click="filter = f.id"
      >
        {{ f.label }}
      </Button>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>{{ filtered.length }} инцидентов</CardTitle>
          <CardDescription>
            Сортировка по времени. Кликните, чтобы открыть контекст и историю.
          </CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <AlertsFeed :alerts="filtered" height="640px" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Breakdown по типам</CardTitle>
        </CardHeader>
        <CardContent>
          <AlertsBreakdown :data="store.alertsBreakdown" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
