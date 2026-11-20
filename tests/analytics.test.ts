import { describe, expect, it } from 'vitest'
import { demoSkills } from '@/data/demo'
import { categoryCounts, ratingHistogram, weeklyReviewCounts } from '@/lib/analytics'
import type { CategoryId, Review, Skill } from '@/types/domain'

function review(createdAt: string, rating = 5): Review {
  return {
    id: `review-${createdAt}`,
    skillId: 'skill-prompt-architect',
    authorId: 'hakim',
    rating,
    body: { en: 'Useful.', ar: 'مفيدة.' },
    createdAt,
    helpfulCount: 0,
  }
}

function skill(id: string, category: CategoryId): Skill {
  return { ...demoSkills[0], id, category }
}

describe('analytics helpers', () => {
  it('buckets reviews into twelve UTC weeks, oldest first', () => {
    const now = new Date('2026-11-20T12:00:00.000Z')
    const points = weeklyReviewCounts(
      [
        review('2026-11-20T10:00:00.000Z'),
        review('2026-11-16T00:00:00.000Z'),
        review('2026-11-15T23:59:00.000Z'),
        review('2026-08-31T00:00:00.000Z'),
        review('2026-08-30T23:59:00.000Z'),
        review('not-a-date'),
      ],
      now,
    )

    expect(points).toHaveLength(12)
    expect(points[0]).toEqual({ startIso: '2026-08-31', count: 1 })
    expect(points[10].startIso).toBe('2026-11-09')
    expect(points[10].count).toBe(1)
    expect(points[11]).toEqual({ startIso: '2026-11-16', count: 2 })
    // Reviews older than the window and invalid timestamps are ignored.
    expect(points.reduce((sum, point) => sum + point.count, 0)).toBe(4)
  })

  it('always returns five rating buckets and ignores invalid ratings', () => {
    const buckets = ratingHistogram([
      review('2026-11-20T10:00:00.000Z', 5),
      review('2026-11-19T10:00:00.000Z', 4),
      review('2026-11-18T10:00:00.000Z', 5),
      review('2026-11-17T10:00:00.000Z', 3),
      review('2026-11-16T10:00:00.000Z', 0),
      review('2026-11-15T10:00:00.000Z', 9),
    ])

    expect(buckets.map((bucket) => bucket.rating)).toEqual([1, 2, 3, 4, 5])
    expect(buckets.map((bucket) => bucket.count)).toEqual([0, 0, 1, 1, 2])
  })

  it('sorts category counts by size, then taxonomy order', () => {
    const counts = categoryCounts([
      skill('a', 'rag'),
      skill('b', 'prompt'),
      skill('c', 'rag'),
      skill('d', 'agents'),
    ])

    expect(counts).toEqual([
      { category: 'rag', count: 2 },
      { category: 'prompt', count: 1 },
      { category: 'agents', count: 1 },
    ])
    expect(categoryCounts([])).toEqual([])
  })
})
