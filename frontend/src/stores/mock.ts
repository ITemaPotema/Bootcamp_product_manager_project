import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import metricsJson from '@/data/metrics.json'
import alertsJson from '@/data/alerts.json'
import chatsJson from '@/data/chats.json'

import type {
  Alert,
  AlertBreakdownItem,
  AlertType,
  ChatRow,
  HeatmapCell,
  MetricsBundle,
  SentimentPoint,
  TeamScore,
} from '@/types'

function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 9301 + 49297) % 233280
    return state / 233280
  }
}

function generateSentiment(days = 30): SentimentPoint[] {
  const rand = seededRandom(42)
  const out: SentimentPoint[] = []
  const now = Date.now()
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000)
    const trend = 60 + Math.sin(i / 5) * 6 + (days - i) * 0.4
    const noise = (rand() - 0.5) * 8
    const score = Math.max(40, Math.min(95, trend + noise))
    const total = 100
    const positive = Math.round(score * 0.65 + (rand() - 0.5) * 5)
    const negative = Math.round((100 - score) * 0.45 + (rand() - 0.5) * 4)
    const neutral = Math.max(0, total - positive - negative)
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

function generateHeatmap(): HeatmapCell[] {
  const rand = seededRandom(7)
  const cells: HeatmapCell[] = []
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
      const noise = (rand() - 0.5) * 18
      cells.push({
        day,
        hour,
        value: Math.max(0, Math.round(base + noise)),
      })
    }
  }
  return cells
}

export const useMockStore = defineStore('mock', () => {
  const loading = ref(true)
  const metrics = ref<MetricsBundle>(metricsJson as MetricsBundle)
  const alerts = ref<Alert[]>(alertsJson as Alert[])
  const chats = ref<ChatRow[]>(chatsJson as ChatRow[])
  const sentiment = ref<SentimentPoint[]>(generateSentiment(30))
  const heatmap = ref<HeatmapCell[]>(generateHeatmap())

  setTimeout(() => {
    loading.value = false
  }, 300)

  const teamScores = computed<TeamScore[]>(() => {
    const teams = new Map<string, { total: number; count: number; alerts: number }>()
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
    [...chats.value].sort((a, b) => b.alerts - a.alerts || a.atmosphere - b.atmosphere).slice(0, 6),
  )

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
  }
})
