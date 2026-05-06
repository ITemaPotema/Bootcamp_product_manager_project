export type AlertType =
  | 'nda_leak'
  | 'secret_leak'
  | 'toxic'
  | 'conflict'
  | 'burnout'
  | 'praise'
  | 'decision'

export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical' | 'info'

export interface Alert {
  id: string
  type: AlertType
  severity: AlertSeverity
  chat: string
  team: string
  author: string
  summary: string
  ts: string
  resolved?: boolean
}

export interface Metric {
  value: number
  deltaPct: number
  spark: number[]
  unit?: string
  hint?: string
}

export interface MetricsBundle {
  atmosphereScore: Metric
  activeChats: Metric
  alertsToday: Metric
  ndaBlocked: Metric
}

export interface SentimentPoint {
  date: string
  positive: number
  neutral: number
  negative: number
  score: number
}

export interface ChatRow {
  id: string
  name: string
  team: string
  members: number
  atmosphere: number
  alerts: number
  activity: number
  trend: number
}

export interface TeamScore {
  team: string
  atmosphere: number
  burnout: number
  praise: number
}

export interface HeatmapCell {
  day: number
  hour: number
  value: number
}

export interface AlertBreakdownItem {
  type: AlertType
  count: number
}
