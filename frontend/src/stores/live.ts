import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { createPollingAbortController, fetchDashboardSnapshot } from '@/lib/api'
import { useUiStore } from '@/stores/ui'
import type {
  Alert,
  AlertBreakdownItem,
  ChatRow,
  HeatmapCell,
  MetricsBundle,
  Period,
  SentimentPoint,
  TeamScore,
} from '@/types'

const WORKING_CHAT_NAME = 'Рабочий чат'

function toEpochMs(ts: string): number {
  // Backend can send naive ISO timestamps without timezone.
  // Treat naive values as UTC to avoid false "old event" filtering.
  const normalized = /z|[+-]\d{2}:\d{2}$/i.test(ts) ? ts : `${ts}Z`
  const value = new Date(normalized).getTime()
  return Number.isNaN(value) ? 0 : value
}

function makeEmptyHeatmap(): HeatmapCell[] {
  const cells: HeatmapCell[] = []
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      cells.push({ day, hour, value: 0 })
    }
  }
  return cells
}

function makeEmptyMetrics(): MetricsBundle {
  return {
    atmosphereScore: {
      value: 0,
      deltaPct: 0,
      spark: Array.from({ length: 14 }, () => 0),
      unit: '/100',
      hint: 'Совокупный индекс настроения по всем чатам',
    },
    activeChats: {
      value: 1,
      deltaPct: 0,
      spark: Array.from({ length: 14 }, () => 1),
      hint: 'Чатов с активностью за 24ч',
    },
    alertsToday: {
      value: 0,
      deltaPct: 0,
      spark: Array.from({ length: 14 }, () => 0),
      hint: 'Инцидентов с момента 00:00',
    },
    ndaBlocked: {
      value: 0,
      deltaPct: 0,
      spark: Array.from({ length: 14 }, () => 0),
      hint: 'Утечек NDA автоматически удалено за неделю',
    },
  }
}

function makeEmptySentimentPoint(date: string): SentimentPoint {
  return {
    date,
    positive: 0,
    neutral: 0,
    negative: 0,
    score: 0,
  }
}

function normalizePeriodSentiment(base: SentimentPoint[], period: Period): SentimentPoint[] {
  if (period === '24h') {
    const now = Date.now()
    const tail = base.length ? base[base.length - 1]! : makeEmptySentimentPoint(new Date().toISOString())
    return Array.from({ length: 24 }, (_, idx) => ({
      date: new Date(now - (23 - idx) * 60 * 60 * 1000).toISOString(),
      positive: tail.positive,
      neutral: tail.neutral,
      negative: tail.negative,
      score: tail.score,
    }))
  }
  if (period === '7d') return base.slice(-7)
  if (period === '90d') {
    const out = [...base]
    while (out.length < 90) {
      const dayOffset = 90 - out.length
      const d = new Date()
      d.setDate(d.getDate() - dayOffset)
      out.unshift(makeEmptySentimentPoint(d.toISOString().slice(0, 10)))
    }
    return out.slice(-90)
  }
  return base.slice(-30)
}

export const useLiveStore = defineStore('live', () => {
  const ui = useUiStore()

  const connected = ref(false)
  const liveMode = ref(true)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastEventAt = ref<string | null>(null)
  const lastPollAt = ref<string | null>(null)
  const sessionStartedAt = ref(new Date().toISOString())
  const pollTimer = ref<number | null>(null)
  const knownAlertIds = ref<Set<string>>(new Set())
  const pollAbort = createPollingAbortController()

  const metrics = ref<MetricsBundle>(makeEmptyMetrics())
  const alerts = ref<Alert[]>([])
  const chats = ref<ChatRow[]>([
    {
      id: 'working-chat',
      name: WORKING_CHAT_NAME,
      team: 'Demo',
      members: 1,
      atmosphere: 0,
      alerts: 0,
      activity: 0,
      trend: 0,
    },
  ])
  const sentimentBase = ref<SentimentPoint[]>([])
  const heatmap = ref<HeatmapCell[]>(makeEmptyHeatmap())
  const teamScores = ref<TeamScore[]>([
    { team: 'Demo', atmosphere: 0, burnout: 0, praise: 0 },
  ])
  const alertsBreakdown = ref<AlertBreakdownItem[]>([])
  const recentAlerts = ref<Alert[]>([])
  const topRiskChats = ref<ChatRow[]>([chats.value[0]!])

  const sentiment = computed(() => normalizePeriodSentiment(sentimentBase.value, ui.period))
  const alertsCount = computed(() => alerts.value.length)
  const workingChatName = computed(() => WORKING_CHAT_NAME)

  function rebuildDerived() {
    const working = chats.value[0]!
    const breakdownMap = new Map<string, number>()
    for (const a of alerts.value) {
      breakdownMap.set(a.type, (breakdownMap.get(a.type) ?? 0) + 1)
    }
    const order = ['nda_leak', 'secret_leak', 'toxic', 'conflict', 'burnout', 'praise', 'decision']
    alertsBreakdown.value = order
      .filter((k) => breakdownMap.has(k))
      .map((type) => ({ type: type as AlertBreakdownItem['type'], count: breakdownMap.get(type) ?? 0 }))
    recentAlerts.value = alerts.value.slice(0, 8)
    topRiskChats.value = [working]
    teamScores.value = [
      {
        team: 'Demo',
        atmosphere: Math.max(0, Math.round(100 - working.alerts * 8)),
        burnout: Math.min(100, working.alerts * 6),
        praise: 0,
      },
    ]
  }

  function upsertSentimentFromAlert(alert: Alert) {
    const nowDate = new Date().toISOString().slice(0, 10)
    const last = sentimentBase.value[sentimentBase.value.length - 1]
    const base = last ?? makeEmptySentimentPoint(nowDate)
    const next: SentimentPoint = {
      date: nowDate,
      positive: Math.max(0, base.positive - 1),
      neutral: Math.max(0, base.neutral - 1),
      negative: base.negative + (alert.type === 'conflict' ? 4 : 2),
      score: Math.max(0, Number((base.score + (alert.type === 'conflict' ? 6 : 3)).toFixed(1))),
    }
    sentimentBase.value.push(next)
    if (sentimentBase.value.length > 90) sentimentBase.value.shift()
  }

  function bumpHeatmap() {
    const day = new Date().getDay()
    const normalizedDay = day === 0 ? 6 : day - 1
    const hour = new Date().getHours()
    const cell = heatmap.value.find((c) => c.day === normalizedDay && c.hour === hour)
    if (cell) cell.value += 1
  }

  function applyNewAlert(rawAlert: Alert) {
    const normalized: Alert = {
      ...rawAlert,
      chat: WORKING_CHAT_NAME,
    }
    alerts.value.unshift(normalized)
    if (alerts.value.length > 100) alerts.value = alerts.value.slice(0, 100)

    const working = chats.value[0]!
    working.alerts += 1
    working.activity += 1
    working.atmosphere = Math.max(0, working.atmosphere + (normalized.type === 'conflict' ? 2 : 1))
    working.trend = Number((working.trend + 0.4).toFixed(1))

    metrics.value.alertsToday.value += 1
    metrics.value.alertsToday.spark = [...metrics.value.alertsToday.spark.slice(1), metrics.value.alertsToday.value]
    if (normalized.type === 'nda_leak') {
      metrics.value.ndaBlocked.value += 1
      metrics.value.ndaBlocked.spark = [...metrics.value.ndaBlocked.spark.slice(1), metrics.value.ndaBlocked.value]
    }
    metrics.value.atmosphereScore.value = Number((working.atmosphere || 0).toFixed(1))
    metrics.value.atmosphereScore.spark = [...metrics.value.atmosphereScore.spark.slice(1), metrics.value.atmosphereScore.value]
    metrics.value.activeChats.value = 1
    metrics.value.activeChats.spark = [...metrics.value.activeChats.spark.slice(1), 1]

    upsertSentimentFromAlert(normalized)
    bumpHeatmap()
    rebuildDerived()
  }

  async function refresh() {
    loading.value = true
    error.value = null
    try {
      const snapshot = await fetchDashboardSnapshot(pollAbort.nextSignal())
      const newAlerts = snapshot.alerts.filter((a) => {
        if (knownAlertIds.value.has(a.id)) return false
        return toEpochMs(a.ts) > toEpochMs(sessionStartedAt.value)
      })
      for (const alert of newAlerts.reverse()) {
        knownAlertIds.value.add(alert.id)
        applyNewAlert(alert)
        lastEventAt.value = alert.ts
      }
      connected.value = true
    } catch (e) {
      connected.value = false
      error.value = e instanceof Error ? e.message : 'Snapshot failed'
    } finally {
      loading.value = false
      lastPollAt.value = new Date().toISOString()
    }
  }

  function stop() {
    if (pollTimer.value !== null) {
      window.clearInterval(pollTimer.value)
      pollTimer.value = null
    }
    pollAbort.abort()
    connected.value = false
  }

  function resetSession() {
    sessionStartedAt.value = new Date().toISOString()
    knownAlertIds.value = new Set()
    metrics.value = makeEmptyMetrics()
    alerts.value = []
    chats.value = [
      {
        id: 'working-chat',
        name: WORKING_CHAT_NAME,
        team: 'Demo',
        members: 1,
        atmosphere: 0,
        alerts: 0,
        activity: 0,
        trend: 0,
      },
    ]
    sentimentBase.value = []
    heatmap.value = makeEmptyHeatmap()
    teamScores.value = [{ team: 'Demo', atmosphere: 0, burnout: 0, praise: 0 }]
    alertsBreakdown.value = []
    recentAlerts.value = []
    topRiskChats.value = [chats.value[0]!]
    lastEventAt.value = null
    lastPollAt.value = null
  }

  function start() {
    if (pollTimer.value !== null) return
    resetSession()
    refresh()
    pollTimer.value = window.setInterval(() => {
      refresh()
    }, 3000)
  }

  return {
    connected,
    liveMode,
    loading,
    error,
    lastEventAt,
    lastPollAt,
    sessionStartedAt,
    workingChatName,
    metrics,
    alerts,
    alertsCount,
    chats,
    sentiment,
    heatmap,
    teamScores,
    alertsBreakdown,
    recentAlerts,
    topRiskChats,
    start,
    stop,
    refresh,
    resetSession,
  }
})
