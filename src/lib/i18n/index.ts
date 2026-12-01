import { ar as legacyAr } from './ar'
import { analyticsAr } from './analytics/ar'
import { analyticsEn } from './analytics/en'
import { builderAr } from './builder/ar'
import { builderEn } from './builder/en'
import { communityAr } from './community/ar'
import { communityEn } from './community/en'
import { copyAr } from './copy/ar'
import { copyEn } from './copy/en'
import { en as legacyEn } from './en'
import { libraryAr } from './library/ar'
import { libraryEn } from './library/en'
import { marketplaceAr } from './marketplace/ar'
import { marketplaceEn } from './marketplace/en'
import { overviewAr } from './overview/ar'
import { overviewEn } from './overview/en'
import { settingsAr } from './settings/ar'
import { settingsEn } from './settings/en'
import { shellAr } from './shell/ar'
import { parseIsoDate } from '@/lib/date'
import { shellEn } from './shell/en'

/** English dictionary = site copy merged with every V5 feature dictionary. */
export const en = {
  ...legacyEn,
  ...shellEn,
  ...overviewEn,
  ...marketplaceEn,
  ...libraryEn,
  ...builderEn,
  ...communityEn,
  ...analyticsEn,
  ...settingsEn,
  ...copyEn,
} as const

export type TranslationKey = keyof typeof en
export type Dictionary = Record<TranslationKey, string>

/**
 * Arabic must cover every key. The annotation below fails the build if a shell
 * or feature key is missing, so the two dictionaries cannot drift.
 */
const ar: Dictionary = {
  ...legacyAr,
  ...shellAr,
  ...overviewAr,
  ...marketplaceAr,
  ...libraryAr,
  ...builderAr,
  ...communityAr,
  ...analyticsAr,
  ...settingsAr,
  ...copyAr,
}

export type Locale = 'en' | 'ar'

export interface LocaleMeta {
  readonly label: string
  readonly nativeLabel: string
  readonly dir: 'ltr' | 'rtl'
  readonly htmlLang: string
  /** Arabic keeps Latin digits for data density and readability. */
  readonly intlLocale: string
}

export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALES: Record<Locale, LocaleMeta> = {
  en: { label: 'English', nativeLabel: 'English', dir: 'ltr', htmlLang: 'en', intlLocale: 'en-US' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl', htmlLang: 'ar', intlLocale: 'ar-u-nu-latn' },
}

const dictionaries = { en, ar } as const

export type TranslationParams = Record<string, string | number>

/**
 * Translate a key for a locale and interpolate `{param}` placeholders.
 * Missing keys fall back to English so a partial translation never breaks the UI.
 */
export function translate(locale: Locale, key: TranslationKey, params?: TranslationParams): string {
  const template: string = dictionaries[locale]?.[key] ?? en[key] ?? key
  if (!params) return template

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : match,
  )
}

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'ar'
}

/** Pick the best locale for a raw `navigator.language` value. */
export function detectLocale(language: string | undefined): Locale {
  return language?.toLowerCase().startsWith('ar') ? 'ar' : DEFAULT_LOCALE
}

export function formatNumber(locale: Locale, value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOCALES[locale].intlLocale, options).format(value)
}

export function formatCurrency(locale: Locale, value: number, currency = 'USD'): string {
  return new Intl.NumberFormat(LOCALES[locale].intlLocale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatPercent(locale: Locale, ratio: number, fractionDigits = 1): string {
  return new Intl.NumberFormat(LOCALES[locale].intlLocale, {
    style: 'percent',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(ratio)
}

/** 18,400 → "18.4K" (localized compact notation). */
export function formatCompactNumber(locale: Locale, value: number): string {
  return new Intl.NumberFormat(LOCALES[locale].intlLocale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatDateShort(locale: Locale, isoDate: string, fallback = '—'): string {
  const date = parseIsoDate(isoDate)
  if (!date) return fallback
  return new Intl.DateTimeFormat(LOCALES[locale].intlLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/** Compact label for chart axes: "12 Nov". */
export function formatMonthDay(locale: Locale, isoDate: string, fallback = '—'): string {
  const date = parseIsoDate(isoDate)
  if (!date) return fallback
  return new Intl.DateTimeFormat(LOCALES[locale].intlLocale, {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatTime(locale: Locale, date: Date, fallback = '—'): string {
  if (!Number.isFinite(date.getTime())) return fallback
  return new Intl.DateTimeFormat(LOCALES[locale].intlLocale, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

/** Short weekday for an ISO date (YYYY-MM-DD), interpreted in local time. */
export function formatWeekday(locale: Locale, isoDate: string, fallback = '—'): string {
  const date = parseIsoDate(isoDate)
  if (!date) return fallback
  return new Intl.DateTimeFormat(LOCALES[locale].intlLocale, { weekday: 'short' }).format(date)
}
