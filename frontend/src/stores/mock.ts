import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import {
  generateAlerts,
  generateChats,
  generateMetrics,
  randFloat,
  randInt,
  range,
} from '@/lib/random'
import { useUiStore } from '@/stores/ui'

import type {
  Alert,
  AlertBreakdownItem,
  AlertType,
  ChatRow,
  HeatmapCell,
  MetricsBundle,
  NewChatPayload,
  Period,
  SentimentPoint,
  TeamScore,
} from '@/types'

function generateSentiment(period: Period): SentimentPoint[] {
  const out: SentimentPoint[] = []
  const now = Date.now()

  if (period === '24h') {
    for (let h = 23; h >= 0; h--) {
      const date = new Date(now - h * 60 * 60 * 1000)
      const hour = date.getHours()
      const dayBoost =
        hour >= 9 && hour <= 19 ? 6 : hour >= 22 || hour <= 6 ? -8 : 0
      const score = Math.max(
        40,
        Math.min(95, 70 + dayBoost + (Math.random() - 0.5) * 12),
      )
      const positive = Math.round(score * 0.65 + (Math.random() - 0.5) * 6)
      const negative = Math.round((100 - score) * 0.45 + (Math.random() - 0.5) * 4)
      const neutral = Math.max(0, 100 - positive - negative)
      out.push({
        date: date.toISOString(),
        positive,
        neutral,
        negative,
        score: Math.round(score * 10) / 10,
      })
    }
    return out
  }

  const days =
    period === '7d' ? 7 : period === '30d' ? 30 : period === '90d' ? 90 : 30
  const stride = period === '90d' ? 1 : 1
  const baseline = randInt(60, 78)
  for (let i = days - 1; i >= 0; i -= stride) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000)
    const trend = baseline + Math.sin(i / 5) * 6 + (days - i) * 0.15
    const noise = (Math.random() - 0.5) * 10
    const score = Math.max(40, Math.min(95, trend + noise))
    const positive = Math.round(score * 0.65 + (Math.random() - 0.5) * 5)
    const negative = Math.round((100 - score) * 0.45 + (Math.random() - 0.5) * 4)
    const neutral = Math.max(0, 100 - positive - negative)
    out.push({
      date: date.toISOString().slice(0, 10),
      positive,
      neutral,
      negative,
      score: Math.round(score * 10) / 10,
    })
  }
  return out
}

function generateHeatmap(period: Period): HeatmapCell[] {
  const cells: HeatmapCell[] = []

  if (period === '24h') {
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const isToday = day === 6
        const intensity = isToday ? 1.4 : 0.55
        let base = 0
        if (hour >= 9 && hour <= 19) base = 50 + Math.sin((hour - 9) / 2) * 20
        else if (hour >= 7 && hour <= 22) base = 22
        else base = 4
        cells.push({
          day,
          hour,
          value: Math.max(
            0,
            Math.round(base * intensity + (Math.random() - 0.5) * 16),
          ),
        })
      }
    }
    return cells
  }

  for (let day = 0; day < 7; day++) {
    const isWeekend = day >= 5
    for (let hour = 0; hour < 24; hour++) {
      let base = 0
      if (!isWeekend) {
        if (hour >= 9 && hour <= 19) base = 60 + Math.sin((hour - 9) / 2) * 25
        else if (hour >= 7 && hour <= 22) base = 30
        else base = 6
      } else {
        if (hour >= 11 && hour <= 20) base = 28
        else if (hour >= 9 && hour <= 22) base = 14
        else base = 4
      }
      const noise = (Math.random() - 0.5) * 18
      const periodMultiplier =
        period === '7d' ? 1 : period === '30d' ? 1.15 : 1.4
      cells.push({
        day,
        hour,
        value: Math.max(0, Math.round(base * periodMultiplier + noise)),
      })
    }
  }
  return cells
}

export const useMockStore = defineStore('mock', () => {
  const ui = useUiStore()
  const loading = ref(true)

  const initialChats = generateChats(12)
  const metrics = ref<MetricsBundle>(generateMetrics())
  const chats = ref<ChatRow[]>(initialChats)
  const alerts = ref<Alert[]>(generateAlerts(initialChats, randInt(14, 22)))

  const sentiment = computed<SentimentPoint[]>(() =>
    generateSentiment(ui.period),
  )
  const heatmap = computed<HeatmapCell[]>(() => generateHeatmap(ui.period))

  setTimeout(() => {
    loading.value = false
  }, 200)

  const teamScores = computed<TeamScore[]>(() => {
    const teams = new Map<
      string,
      { total: number; count: number; alerts: number }
    >()
    for (const chat of chats.value) {
      const cur = teams.get(chat.team) ?? { total: 0, count: 0, alerts: 0 }
      cur.total += chat.atmosphere
      cur.count += 1
      cur.alerts += chat.alerts
      teams.set(chat.team, cur)
    }
    return Array.from(teams.entries())
      .map(([team, agg]) => {
        const atmosphere = Math.round(agg.total / agg.count)
        return {
          team,
          atmosphere,
          burnout: Math.max(0, Math.round((agg.alerts / agg.count) * 12)),
          praise: Math.round(atmosphere / 12),
        }
      })
      .sort((a, b) => b.atmosphere - a.atmosphere)
  })

  const alertsBreakdown = computed<AlertBreakdownItem[]>(() => {
    const counts = new Map<AlertType, number>()
    for (const a of alerts.value) {
      counts.set(a.type, (counts.get(a.type) ?? 0) + 1)
    }
    const order: AlertType[] = [
      'nda_leak',
      'secret_leak',
      'toxic',
      'conflict',
      'burnout',
      'praise',
      'decision',
    ]
    return order
      .filter((t) => counts.has(t))
      .map((type) => ({ type, count: counts.get(type) ?? 0 }))
  })

  const recentAlerts = computed(() =>
    [...alerts.value]
      .sort((a, b) => new Date(b.ts).getTime() - new Date(a.ts).getTime())
      .slice(0, 8),
  )

  const topRiskChats = computed(() =>
    [...chats.value]
      .sort((a, b) => b.alerts - a.alerts || a.atmosphere - b.atmosphere)
      .slice(0, 6),
  )

  const teams = computed(() => {
    const set = new Set<string>()
    for (const c of chats.value) set.add(c.team)
    return Array.from(set).sort()
  })

  function addChat(payload: NewChatPayload) {
    const displayName = payload.name.startsWith('#')
      ? payload.name
      : `#${payload.name.replace(/^#+/, '')}`
    chats.value = [
      {
        id: `c_${Math.random().toString(36).slice(2, 9)}`,
        name: displayName,
        team: payload.team,
        members: payload.members,
        atmosphere: randInt(70, 92),
        alerts: 0,
        activity: randInt(20, 80),
        trend: randFloat(-2, 4, 1),
      },
      ...chats.value,
    ]
  }

  function regenerate() {
    const newChats = generateChats(12)
    metrics.value = generateMetrics()
    chats.value = newChats
    alerts.value = generateAlerts(newChats, randInt(14, 22))
  }

  return {
    loading,
    metrics,
    alerts,
    chats,
    sentiment,
    heatmap,
    teamScores,
    alertsBreakdown,
    recentAlerts,
    topRiskChats,
    teams,
    addChat,
    regenerate,
  }
})

export { range }
