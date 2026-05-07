<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Sparkles, Download, RefreshCw } from 'lucide-vue-next'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

import PageHeading from '@/components/PageHeading.vue'
import KpiCard from '@/components/dashboard/KpiCard.vue'
import AtmosphereChart from '@/components/dashboard/AtmosphereChart.vue'
import AlertsFeed from '@/components/dashboard/AlertsFeed.vue'
import TeamScoreBar from '@/components/dashboard/TeamScoreBar.vue'
import AlertsBreakdown from '@/components/dashboard/AlertsBreakdown.vue'
import ActivityHeatmap from '@/components/dashboard/ActivityHeatmap.vue'
import TopChatsTable from '@/components/dashboard/TopChatsTable.vue'

import { useLiveStore } from '@/stores/live'
import { useUiStore } from '@/stores/ui'
import { useSettingsStore } from '@/stores/settings'
import { downloadJSON, timestampSlug } from '@/lib/export'

const live = useLiveStore()
const ui = useUiStore()
const settings = useSettingsStore()
const { t } = useI18n()

const metrics = computed(() => live.metrics)
const alerts = computed(() => live.alerts)
const recentAlerts = computed(() => live.recentAlerts)
const sentiment = computed(() => live.sentiment)
const heatmap = computed(() => live.heatmap)
const teamScores = computed(() => live.teamScores)
const alertsBreakdown = computed(() => live.alertsBreakdown)
const topRiskChats = computed(() => live.topRiskChats)
const chats = computed(() => live.chats)

const periodDescriptionLocalized = computed(() => {
  switch (ui.period) {
    case '24h':
      return t('dashboard.period24h')
    case '7d':
      return t('dashboard.period7d')
    case '90d':
      return t('dashboard.period90d')
    default:
      return t('dashboard.period30d')
  }
})

function exportSnapshot() {
  downloadJSON(`pomogii-export-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    period: ui.period,
    metrics: metrics.value,
    sentiment: sentiment.value,
    chats: chats.value,
    alerts: alerts.value,
    heatmap: heatmap.value,
    teamScores: teamScores.value,
    alertsBreakdown: alertsBreakdown.value,
    settings: settings.snapshot(),
    liveMode: true,
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      :eyebrow="t('dashboard.eyebrow')"
      :title="t('dashboard.title')"
      :description="t('dashboard.description')"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="live.refresh()">
          <RefreshCw class="size-4" />
          {{ t('dashboard.refresh') }}
        </Button>
        <Button variant="outline" size="sm" @click="exportSnapshot">
          <Download class="size-4" />
          {{ t('dashboard.export') }}
        </Button>
        <Button size="sm">
          <Sparkles class="size-4" />
          {{ t('dashboard.savedView') }}
        </Button>
      </template>
    </PageHeading>

    <Card class="border-dashed">
      <CardContent class="py-3 flex flex-wrap items-center gap-3 text-xs">
        <Badge :variant="live.connected ? 'success' : 'warning'">
          {{ live.connected ? t('dashboard.liveFromTelegram') : t('dashboard.pollingRetry') }}
        </Badge>
        <span class="text-muted-foreground">{{ t('dashboard.apiPolling', { state: live.connected ? t('dashboard.online') : t('dashboard.reconnecting') }) }}</span>
        <span class="text-muted-foreground">{{ t('dashboard.lastPoll', { value: live.lastPollAt ?? '—' }) }}</span>
        <span class="text-muted-foreground">{{ t('dashboard.lastEvent', { value: live.lastEventAt ?? '—' }) }}</span>
      </CardContent>
    </Card>

    <div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
      <div class="appear delay-50">
        <KpiCard
          :label="t('dashboard.metricAtmosphere')"
          :value="metrics.atmosphereScore.value"
          :delta="metrics.atmosphereScore.deltaPct"
          :spark="metrics.atmosphereScore.spark"
          :unit="metrics.atmosphereScore.unit"
          :hint="metrics.atmosphereScore.hint"
          tone="primary"
        />
      </div>
      <div class="appear delay-100">
        <KpiCard
          :label="t('dashboard.metricActiveChats')"
          :value="metrics.activeChats.value"
          :delta="metrics.activeChats.deltaPct"
          :spark="metrics.activeChats.spark"
          :hint="metrics.activeChats.hint"
          tone="accent"
        />
      </div>
      <div class="appear delay-150">
        <KpiCard
          :label="t('dashboard.metricAlertsToday')"
          :value="metrics.alertsToday.value"
          :delta="metrics.alertsToday.deltaPct"
          :spark="metrics.alertsToday.spark"
          :hint="metrics.alertsToday.hint"
          tone="danger"
          :invertDelta="true"
        />
      </div>
      <div class="appear delay-200">
        <KpiCard
          :label="t('dashboard.metricNdaBlocked')"
          :value="metrics.ndaBlocked.value"
          :delta="metrics.ndaBlocked.deltaPct"
          :spark="metrics.ndaBlocked.spark"
          :hint="metrics.ndaBlocked.hint"
          tone="success"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 appear delay-300">
      <Card class="xl:col-span-2">
        <CardHeader class="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle>{{ t('dashboard.sentimentDynamics') }}</CardTitle>
            <CardDescription>
              {{ periodDescriptionLocalized }}
            </CardDescription>
          </div>
          <div class="flex items-center gap-3 text-xs">
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-3)]" />
              <span class="text-muted-foreground">{{ t('dashboard.positive') }}</span>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-5)]" />
              <span class="text-muted-foreground">{{ t('dashboard.negative') }}</span>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-1)]" />
              <span class="text-muted-foreground">{{ t('dashboard.score') }}</span>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <AtmosphereChart :data="sentiment" :period="ui.period" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex items-center justify-between">
            <CardTitle>{{ t('dashboard.liveAlerts') }}</CardTitle>
            <Badge variant="danger" class="tabular">
              {{ t('dashboard.activeCount', { count: alerts.length }) }}
            </Badge>
          </div>
          <CardDescription>
            {{ t('dashboard.liveAlertsDescription') }}
          </CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <AlertsFeed :alerts="recentAlerts" height="420px" />
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 appear delay-400">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>{{ t('dashboard.teamAtmosphere') }}</CardTitle>
          <CardDescription>
            {{ t('dashboard.teamAtmosphereDescription') }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TeamScoreBar :data="teamScores" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('dashboard.alertsBreakdown') }}</CardTitle>
          <CardDescription>{{ t('dashboard.last7Days') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertsBreakdown :data="alertsBreakdown" />
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 appear delay-500">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>{{ t('dashboard.topRiskChats') }}</CardTitle>
          <CardDescription>{{ t('dashboard.topRiskChatsDescription') }}</CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <TopChatsTable :rows="topRiskChats" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('dashboard.activityHeatmap') }}</CardTitle>
          <CardDescription>
            {{ t('dashboard.activityHeatmapDescription') }}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityHeatmap :cells="heatmap" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
