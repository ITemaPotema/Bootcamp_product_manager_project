import type {
  Alert,
  AlertBreakdownItem,
  ChatRow,
  HeatmapCell,
  MetricsBundle,
  SentimentPoint,
  TeamScore,
} from '@/types'

export interface DashboardSnapshot {
  generatedAt: string
  metrics: MetricsBundle
  alerts: Alert[]
  chats: ChatRow[]
  sentiment: SentimentPoint[]
  heatmap: HeatmapCell[]
  teamScores: TeamScore[]
  alertsBreakdown: AlertBreakdownItem[]
  recentAlerts: Alert[]
  topRiskChats: ChatRow[]
}

export interface LiveEvent {
  id: string
  kind: 'snapshot' | 'alert'
  ts: string
  payload: Record<string, unknown>
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:8000')

export async function fetchDashboardSnapshot(signal?: AbortSignal): Promise<DashboardSnapshot> {
  const res = await fetch(`${API_BASE}/dashboard/snapshot`, { signal })
  if (!res.ok) {
    throw new Error(`Snapshot request failed: ${res.status}`)
  }
  return (await res.json()) as DashboardSnapshot
}

export function createPollingAbortController() {
  let current: AbortController | null = null
  return {
    nextSignal() {
      current?.abort()
      current = new AbortController()
      return current.signal
    },
    abort() {
      current?.abort()
      current = null
    },
  }
}

export function getApiBaseUrl() {
  return API_BASE
}
