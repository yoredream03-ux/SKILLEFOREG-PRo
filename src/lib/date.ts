/**
 * Date parsing shared by storage validation and display formatting.
 *
 * Persisted dates are untrusted: an import may contain an invalid `updatedAt`
 * and older workspaces may already hold one. Callers must be able to reject or
 * repair bad values before they reach `Intl.DateTimeFormat`, which throws a
 * `RangeError` for invalid dates.
 */

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Parse a `YYYY-MM-DD` date at local midnight, or a full ISO timestamp.
 * Returns `null` when the value is missing or not a real calendar date.
 */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null

  const match = DATE_ONLY.exec(trimmed)
  if (match) {
    const year = Number(match[1])
    const month = Number(match[2])
    const day = Number(match[3])
    const date = new Date(0)
    date.setHours(0, 0, 0, 0)
    date.setFullYear(year, month - 1, day)
    // Reject rolled-over values such as 2026-02-30.
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null
    }
    return date
  }

  const date = new Date(trimmed)
  return Number.isFinite(date.getTime()) ? date : null
}

/** True when `value` is a string containing a real date or ISO timestamp. */
export function isValidIsoDate(value: unknown): value is string {
  return typeof value === 'string' && parseIsoDate(value) !== null
}

/** Current calendar date in the same `YYYY-MM-DD` form used by the catalog. */
export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10)
}
