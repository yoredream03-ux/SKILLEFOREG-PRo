import { describe, expect, it } from 'vitest'
import { demoSkills } from '@/data/demo'
import {
  averageRating,
  createLocalReview,
  helpfulTotal,
  reviewSummary,
  reviewsForSkill,
  validateReviewDraft,
} from '@/lib/reviews'
import { appDataReducer, createDefaultData, parseAppData } from '@/store/appData'
import type { Review } from '@/types/domain'

const reviewedSkill = demoSkills.find((skill) => skill.id === 'skill-prompt-architect')!
const unreviewedSkill = demoSkills.find((skill) => skill.id === 'skill-prompt-regression')!

function review(overrides: Partial<Review> = {}): Review {
  return {
    id: 'review-test-1',
    skillId: 'skill-prompt-architect',
    authorId: 'hakim',
    rating: 5,
    body: { en: 'Clear and useful.', ar: 'واضحة ومفيدة.' },
    createdAt: '2026-11-20T10:00:00.000Z',
    helpfulCount: 0,
    ...overrides,
  }
}

describe('review math', () => {
  it('averages reviews to one decimal and handles an empty list', () => {
    expect(averageRating([])).toBe(0)
    expect(averageRating([review({ rating: 5 }), review({ rating: 4 }), review({ rating: 4 })])).toBe(
      4.3,
    )
  })

  it('merges seeded and local reviews newest first', () => {
    const local = review({ id: 'review-local', createdAt: '2026-11-20T12:00:00.000Z' })
    const list = reviewsForSkill('skill-prompt-architect', [local])
    expect(list[0].id).toBe('review-local')
    expect(list.length).toBeGreaterThan(1)
    expect(list.every((entry) => entry.skillId === 'skill-prompt-architect')).toBe(true)
  })

  it('uses workspace reviews when present and catalog stats otherwise', () => {
    const local = review({ rating: 5 })
    const withLocal = reviewSummary(reviewedSkill, [local])
    expect(withLocal.usingCatalog).toBe(false)
    expect(withLocal.count).toBe(3)

    const catalog = reviewSummary(unreviewedSkill, [])
    expect(catalog.usingCatalog).toBe(true)
    expect(catalog.average).toBe(unreviewedSkill.rating)
    expect(catalog.count).toBe(unreviewedSkill.reviewCount)
  })

  it('rejects missing ratings and short bodies', () => {
    expect(validateReviewDraft({ rating: 0, body: 'A useful review' })).toBe('rating')
    expect(validateReviewDraft({ rating: 5, body: '   ' })).toBe('body')
    expect(validateReviewDraft({ rating: 5, body: ' a ' })).toBe('body')
    expect(validateReviewDraft({ rating: 5, body: 'A useful review.' })).toBeNull()
  })

  it('builds a bilingual local review only from valid input', () => {
    expect(createLocalReview('skill-prompt-architect', 'hakim', { rating: 0, body: 'x' })).toBeNull()

    const created = createLocalReview('skill-prompt-architect', 'hakim', {
      rating: 4,
      body: '  Grounded and inspectable.  ',
    })
    expect(created).not.toBeNull()
    expect(created?.body).toEqual({
      en: 'Grounded and inspectable.',
      ar: 'Grounded and inspectable.',
    })
    expect(helpfulTotal(created!, false)).toBe(0)
    expect(helpfulTotal(created!, true)).toBe(1)
  })
})

describe('review store', () => {
  it('adds a review, replaces the same author/skill, and toggles helpful', () => {
    let state = createDefaultData()
    const first = review()
    state = appDataReducer(state, { type: 'review/add', review: first })
    expect(state.reviews).toHaveLength(1)

    const updated = review({ rating: 4, body: { en: 'Updated body.', ar: 'نص محدث.' } })
    state = appDataReducer(state, { type: 'review/add', review: updated })
    expect(state.reviews).toHaveLength(1)
    expect(state.reviews[0].rating).toBe(4)

    state = appDataReducer(state, { type: 'review/helpful', reviewId: first.id })
    expect(state.reviewHelpfulIds).toEqual([first.id])
    state = appDataReducer(state, { type: 'review/helpful', reviewId: first.id })
    expect(state.reviewHelpfulIds).toEqual([])
  })

  it('ignores invalid reviews, unknown skills and unknown review votes', () => {
    let state = createDefaultData()
    state = appDataReducer(state, { type: 'review/add', review: review({ rating: 9 }) })
    expect(state.reviews).toHaveLength(0)

    state = appDataReducer(state, {
      type: 'review/add',
      review: review({ skillId: 'ghost-skill' }),
    })
    expect(state.reviews).toHaveLength(0)

    state = appDataReducer(state, { type: 'review/helpful', reviewId: 'ghost-review' })
    expect(state.reviewHelpfulIds).toEqual([])
  })

  it('parses only valid reviews and helpful ids during restore', () => {
    const valid = review()
    const raw = JSON.stringify({
      schemaVersion: 1,
      profile: { xp: 3420, reputation: 87 },
      library: { saved: [], favorites: [], progress: {} },
      overrides: {},
      localSkills: [],
      reviews: [
        valid,
        review({ id: 'bad-rating', rating: 6 }),
        review({ id: 'bad-skill', skillId: 'ghost-skill' }),
        review({ id: 'bad-author', authorId: 'ghost-user' }),
        review({ id: 'bad-body', body: { en: '', ar: '' } }),
      ],
      reviewHelpfulIds: [valid.id, 'review-demo-prompt-architect-layla', 'ghost-review'],
    })

    const parsed = parseAppData(raw)
    expect(parsed.reviews.map((entry) => entry.id)).toEqual([valid.id])
    expect(parsed.reviewHelpfulIds).toEqual([
      valid.id,
      'review-demo-prompt-architect-layla',
    ])
  })
})
