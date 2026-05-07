<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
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
import { useLiveStore } from '@/stores/live'
import { downloadJSON, timestampSlug } from '@/lib/export'
import type { AlertType } from '@/types'

const live = useLiveStore()
const { t } = useI18n()
const alerts = computed(() => live.alerts)
const breakdown = computed(() => live.alertsBreakdown)

const filter = ref<AlertType | 'all'>('all')

const filtered = computed(() => {
  if (filter.value === 'all') return alerts.value
  return alerts.value.filter((a) => a.type === filter.value)
})

const filters: { id: AlertType | 'all'; label: string }[] = [
  { id: 'all', label: 'alertsPage.filters.all' },
  { id: 'nda_leak', label: 'alertsPage.filters.nda' },
  { id: 'secret_leak', label: 'alertsPage.filters.secrets' },
  { id: 'toxic', label: 'alertsPage.filters.toxic' },
  { id: 'conflict', label: 'alertsPage.filters.conflicts' },
  { id: 'burnout', label: 'alertsPage.filters.burnout' },
  { id: 'praise', label: 'alertsPage.filters.praise' },
  { id: 'decision', label: 'alertsPage.filters.decisions' },
]

function exportAlerts() {
  downloadJSON(`pomogii-alerts-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    filter: filter.value,
    count: filtered.value.length,
    breakdown: breakdown.value,
    alerts: filtered.value,
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      :eyebrow="t('alertsPage.eyebrow')"
      :title="t('alertsPage.title')"
      :description="t('alertsPage.description')"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="exportAlerts">
          <Download class="size-4" />
          {{ t('alertsPage.export') }}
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
        {{ t(f.label) }}
      </Button>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>{{ t('alertsPage.incidentsCount', { count: filtered.length }) }}</CardTitle>
          <CardDescription>
            {{ t('alertsPage.incidentsDescription') }}
          </CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <AlertsFeed :alerts="filtered" height="640px" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('alertsPage.breakdownTitle') }}</CardTitle>
        </CardHeader>
        <CardContent>
          <AlertsBreakdown :data="breakdown" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
