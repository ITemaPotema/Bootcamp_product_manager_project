import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number, opts: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1, ...opts }).format(value)
}

export function formatDelta(value: number) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function formatRelativeTime(iso: string) {
  const date = new Date(iso)
  const now = Date.now()
  const diffMs = now - date.getTime()
  const minutes = Math.round(diffMs / 60000)
  if (minutes < 1) return 'только что'
  if (minutes < 60) return `${minutes} мин назад`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} ч назад`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} дн назад`
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: 'short' })
}
