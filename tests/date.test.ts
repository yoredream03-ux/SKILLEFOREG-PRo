import { describe, expect, it } from 'vitest'
import { isValidIsoDate, parseIsoDate } from '@/lib/date'
import { formatDateShort, formatMonthDay, formatTime, formatWeekday } from '@/lib/i18n'

describe('date parsing', () => {
  it('accepts real calendar dates and ISO timestamps', () => {
    expect(parseIsoDate('2026-11-16')?.getFullYear()).toBe(2026)
    expect(parseIsoDate('2026-11-16T09:20:00.000Z')?.getTime()).toBe(
      Date.parse('2026-11-16T09:20:00.000Z'),
    )
    expect(isValidIsoDate('2026-02-28')).toBe(true)
  })

  it('rejects malformed and rolled-over dates', () => {
    expect(parseIsoDate('not-a-date')).toBeNull()
    expect(parseIsoDate('2026-02-30')).toBeNull()
    expect(parseIsoDate('2026-13-01')).toBeNull()
    expect(parseIsoDate('')).toBeNull()
    expect(parseIsoDate(null)).toBeNull()
    expect(isValidIsoDate(42)).toBe(false)
  })

  it('formatters return a fallback instead of throwing', () => {
    expect(formatDateShort('en', 'not-a-date')).toBe('—')
    expect(formatMonthDay('ar', 'not-a-date')).toBe('—')
    expect(formatWeekday('en', 'not-a-date')).toBe('—')
    expect(formatTime('en', new Date('not-a-date'))).toBe('—')
  })
})
