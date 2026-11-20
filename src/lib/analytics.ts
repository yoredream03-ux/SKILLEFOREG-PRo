import { categoryOrder } from '@/lib/taxonomy'
import type { CategoryId, Review, Skill } from '@/types/domain'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export interface WeeklyPoint {
  /** ISO date (YYYY-MM-DD) for the Monday that starts the week, UTC. */
  readonly startIso: string
  readonly count: number
}

function startOfUtcWeek(date: Date): number {
  const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  const day = new Date(midnight).getUTCDay()
  const mondayOffset = (day + 6) % 7
  return midnight - mondayOffset * 24 * 60 * 60 * 1000
}

/**
 * Count reviews per week for the last `weeks` weeks (oldest first).
 * Buckets are UTC Monday–Sunday so the result is deterministic in tests.
 */
export function weeklyReviewCounts(
  reviews: readonly Review[],
  now: Date = new Date(),
  weeks = 12,
): WeeklyPoint[] {
  const safeWeeks = Math.max(1, Math.trunc(weeks))
  const currentStart = startOfUtcWeek(now)
  const firstStart = currentStart - (safeWeeks - 1) * WEEK_MS
  const counts = new Array<number>(safeWeeks).fill(0)

  for (const review of reviews) {
    const created = new Date(review.createdAt).getTime()
    if (!Number.isFinite(created)) continue
    const index = Math.floor((created - firstStart) / WEEK_MS)
    if (index >= 0 && index < safeWeeks) counts[index] += 1
  }

  return counts.map((count, index) => ({
    startIso: new Date(firstStart + index * WEEK_MS).toISOString().slice(0, 10),
    count,
  }))
}

export interface RatingBucket {
  readonly rating: 1 | 2 | 3 | 4 | 5
  readonly count: number
}

/** Five buckets, always in ascending star order — zeroes included. */
export function ratingHistogram(reviews: readonly Review[]): RatingBucket[] {
  const counts = new Map<number, number>()
  for (const review of reviews) {
    if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) continue
    counts.set(review.rating, (counts.get(review.rating) ?? 0) + 1)
  }
  return ([1, 2, 3, 4, 5] as const).map((rating) => ({
    rating,
    count: counts.get(rating) ?? 0,
  }))
}

export interface CategoryBucket {
  readonly category: CategoryId
  readonly count: number
}

/** Category mix for a set of skills, largest first, ties in taxonomy order. */
export function categoryCounts(skills: readonly Skill[]): CategoryBucket[] {
  const counts = new Map<CategoryId, number>()
  for (const skill of skills) {
    counts.set(skill.category, (counts.get(skill.category) ?? 0) + 1)
  }

  return categoryOrder
    .flatMap((category) => {
      const count = counts.get(category) ?? 0
      return count > 0 ? [{ category, count }] : []
    })
    .sort((a, b) => b.count - a.count || categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category))
}
