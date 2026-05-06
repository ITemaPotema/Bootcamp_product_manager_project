<script setup lang="ts">
import { computed } from 'vue'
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

import { useMockStore } from '@/stores/mock'
import { useUiStore } from '@/stores/ui'
import { useSettingsStore } from '@/stores/settings'
import { downloadJSON, timestampSlug } from '@/lib/export'

const store = useMockStore()
const ui = useUiStore()
const settings = useSettingsStore()

const metrics = computed(() => store.metrics)

const periodDescription = computed(() => {
  switch (ui.period) {
    case '24h':
      return 'Доля позитивных и негативных сообщений + общий score за 24 часа'
    case '7d':
      return 'Доля позитивных и негативных сообщений + общий score за 7 дней'
    case '90d':
      return 'Доля позитивных и негативных сообщений + общий score за 90 дней'
    default:
      return 'Доля позитивных и негативных сообщений + общий score за 30 дней'
  }
})

function exportSnapshot() {
  downloadJSON(`pulse-export-${timestampSlug()}`, {
    generatedAt: new Date().toISOString(),
    period: ui.period,
    metrics: store.metrics,
    sentiment: store.sentiment,
    chats: store.chats,
    alerts: store.alerts,
    heatmap: store.heatmap,
    teamScores: store.teamScores,
    alertsBreakdown: store.alertsBreakdown,
    settings: settings.snapshot(),
  })
}
</script>

<template>
  <div class="space-y-6">
    <PageHeading
      eyebrow="Live · обновляется каждую минуту"
      title="Atmosphere overview"
      description="Совокупная картина по чатам компании. Бот следит за настроением, защищает NDA-данные и подсказывает менеджерам, где нужно вмешательство."
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="store.regenerate()">
          <RefreshCw class="size-4" />
          Обновить
        </Button>
        <Button variant="outline" size="sm" @click="exportSnapshot">
          <Download class="size-4" />
          Экспорт
        </Button>
        <Button size="sm">
          <Sparkles class="size-4" />
          Saved view
        </Button>
      </template>
    </PageHeading>

    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div class="appear delay-50">
        <KpiCard
          label="Atmosphere score"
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
          label="Active chats"
          :value="metrics.activeChats.value"
          :delta="metrics.activeChats.deltaPct"
          :spark="metrics.activeChats.spark"
          :hint="metrics.activeChats.hint"
          tone="accent"
        />
      </div>
      <div class="appear delay-150">
        <KpiCard
          label="Alerts today"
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
          label="NDA blocked / 7д"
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
            <CardTitle>Sentiment dynamics</CardTitle>
            <CardDescription>
              {{ periodDescription }}
            </CardDescription>
          </div>
          <div class="flex items-center gap-3 text-xs">
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-3)]" />
              <span class="text-muted-foreground">positive</span>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-5)]" />
              <span class="text-muted-foreground">negative</span>
            </span>
            <span class="flex items-center gap-1.5">
              <span class="size-2 rounded-full bg-[var(--color-chart-1)]" />
              <span class="text-muted-foreground">score</span>
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <AtmosphereChart :data="store.sentiment" :period="ui.period" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div class="flex items-center justify-between">
            <CardTitle>Live alerts</CardTitle>
            <Badge variant="danger" class="tabular">
              {{ store.alerts.length }} активных
            </Badge>
          </div>
          <CardDescription>
            Свежие инциденты, требующие внимания менеджера
          </CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <AlertsFeed :alerts="store.recentAlerts" height="420px" />
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 appear delay-400">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>Team atmosphere</CardTitle>
          <CardDescription>
            Score + риск выгорания по командам (выше столбик — выше риск)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TeamScoreBar :data="store.teamScores" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Alerts breakdown</CardTitle>
          <CardDescription>За последние 7 дней</CardDescription>
        </CardHeader>
        <CardContent>
          <AlertsBreakdown :data="store.alertsBreakdown" />
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4 appear delay-500">
      <Card class="xl:col-span-2">
        <CardHeader>
          <CardTitle>Top risk chats</CardTitle>
          <CardDescription>Чаты с наибольшим количеством инцидентов</CardDescription>
        </CardHeader>
        <CardContent class="pt-0">
          <TopChatsTable :rows="store.topRiskChats" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activity heatmap</CardTitle>
          <CardDescription>
            Сообщения по дням и часам — видно ночные пиковые сессии
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActivityHeatmap :cells="store.heatmap" />
        </CardContent>
      </Card>
    </div>
  </div>
</template>
