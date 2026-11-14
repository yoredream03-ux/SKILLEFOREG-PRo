import { describe, expect, it } from 'vitest'
import {
  detectLocale,
  formatCurrency,
  formatNumber,
  formatPercent,
  isLocale,
  translate,
} from '@/lib/i18n'

describe('i18n', () => {
  it('translates both locales', () => {
    expect(translate('en', 'nav.pricing')).toBe('Pricing')
    expect(translate('ar', 'nav.pricing')).toBe('الأسعار')
  })

  it('interpolates parameters', () => {
    expect(translate('en', 'common.switchTo', { language: 'العربية' })).toBe('Switch to العربية')
    expect(translate('ar', 'hero.trust', { count: 38 })).toContain('38')
  })

  it('falls back to the key when a translation is missing', () => {
    // Simulates a dictionary entry that has not been translated yet.
    expect(translate('ar', 'missing.key' as never)).toBe('missing.key')
  })

  it('detects Arabic browser languages', () => {
    expect(detectLocale('ar-EG')).toBe('ar')
    expect(detectLocale('ar')).toBe('ar')
    expect(detectLocale('en-GB')).toBe('en')
    expect(detectLocale(undefined)).toBe('en')
  })

  it('validates locale values', () => {
    expect(isLocale('ar')).toBe(true)
    expect(isLocale('fr')).toBe(false)
    expect(isLocale(null)).toBe(false)
  })

  it('formats numbers, currency and percentages', () => {
    expect(formatNumber('en', 1200)).toBe('1,200')
    expect(formatCurrency('en', 19)).toBe('$19')
    expect(formatPercent('en', 0.038, 2)).toBe('3.80%')
  })
})
