import { demoReviews } from '@/data/reviews'
import type { Review, Skill } from '@/types/domain'

export const MIN_REVIEW_LENGTH = 4
export const MAX_REVIEW_LENGTH = 600
export const MAX_LOCAL_REVIEWS = 100

export interface ReviewDraft {
  readonly rating: number
  readonly body: string
}

export type ReviewFieldError = 'rating' | 'body'

function byNewest(a: Review, b: Review): number {
  return b.createdAt.localeCompare(a.createdAt)
}

/** Demo reviews plus local reviews for one skill, newest first. */
export function reviewsForSkill(skillId: string, localReviews: readonly Review[]): Review[] {
  return [...demoReviews.filter((review) => review.skillId === skillId), ...localReviews.filter((review) => review.skillId === skillId)].sort(
    byNewest,
  )
}

/** Every demo and local review in the workspace, newest first. */
export function allReviews(localReviews: readonly Review[]): Review[] {
  return [...demoReviews, ...localReviews].sort(byNewest)
}

/** Average rounded to one decimal; 0 when there are no reviews. */
export function averageRating(reviews: readonly Review[]): number {
  if (reviews.length === 0) return 0
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return Math.round((total / reviews.length) * 10) / 10
}

export interface ReviewSummary {
  readonly average: number
  readonly count: number
  /** True when the catalog demo rating is standing in for workspace reviews. */
  readonly usingCatalog: boolean
}

/**
 * Workspace reviews win when present. Otherwise the catalog's clearly-labelled
 * demo rating is shown so cards and detail views never display an empty score.
 */
export function reviewSummary(skill: Skill, localReviews: readonly Review[]): ReviewSummary {
  const reviews = reviewsForSkill(skill.id, localReviews)
  if (reviews.length > 0) {
    return { average: averageRating(reviews), count: reviews.length, usingCatalog: false }
  }
  return { average: skill.rating, count: skill.reviewCount, usingCatalog: true }
}

/** Return the first invalid field, or null when the draft is complete. */
export function validateReviewDraft(draft: ReviewDraft): ReviewFieldError | null {
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) return 'rating'
  const body = draft.body.trim()
  if (body.length < MIN_REVIEW_LENGTH) return 'body'
  if (body.length > MAX_REVIEW_LENGTH) return 'body'
  return null
}

export function isValidReview(review: Review): boolean {
  if (!review.id || !review.skillId || !review.authorId) return false
  if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) return false
  if (review.body.en.trim().length === 0 || review.body.ar.trim().length === 0) return false
  if (review.body.en.length > MAX_REVIEW_LENGTH || review.body.ar.length > MAX_REVIEW_LENGTH) {
    return false
  }
  if (!Number.isFinite(new Date(review.createdAt).getTime())) return false
  return Number.isFinite(review.helpfulCount) && review.helpfulCount >= 0
}

function newReviewId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `review-${crypto.randomUUID()}`
  }
  return `review-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Build a local review from the composer. The same text is stored for both
 * locales because user-authored copy is language-agnostic.
 */
export function createLocalReview(
  skillId: string,
  authorId: string,
  draft: ReviewDraft,
): Review | null {
  if (validateReviewDraft(draft) !== null) return null
  const body = draft.body.trim()
  return {
    id: newReviewId(),
    skillId,
    authorId,
    rating: draft.rating,
    body: { en: body, ar: body },
    createdAt: new Date().toISOString(),
    helpfulCount: 0,
  }
}

/** Display count for a review, including the current user's helpful vote. */
export function helpfulTotal(review: Review, voted: boolean): number {
  return review.helpfulCount + (voted ? 1 : 0)
}
