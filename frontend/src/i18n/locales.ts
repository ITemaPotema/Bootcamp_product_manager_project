export const LOCALE_STORAGE_KEY = 'pomogii.locale'

export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'pt', label: 'Português' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
] as const

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number]['code']

export const DEFAULT_LOCALE: SupportedLocale = 'en'

const CODES = new Set<string>(SUPPORTED_LOCALES.map((locale) => locale.code))

export function normalizeLocale(input?: string | null): SupportedLocale | null {
  if (!input) return null
  const primary = input.toLowerCase().split('-')[0] ?? ''
  return CODES.has(primary) ? (primary as SupportedLocale) : null
}

export function detectPreferredLocale(): SupportedLocale {
  if (typeof window !== 'undefined') {
    const saved = normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY))
    if (saved) return saved
  }
  const browser = normalizeLocale(typeof navigator !== 'undefined' ? navigator.language : null)
  return browser ?? DEFAULT_LOCALE
}
