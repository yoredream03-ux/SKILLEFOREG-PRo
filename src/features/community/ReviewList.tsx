import { MessageSquare, ThumbsUp } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { StarRating } from '@/components/ui/StarRating'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { currentProfileId, findProfile } from '@/data/demo'
import { useI18n } from '@/hooks/useI18n'
import { formatDateShort } from '@/lib/i18n'
import {
  createLocalReview,
  helpfulTotal,
  MAX_REVIEW_LENGTH,
  MIN_REVIEW_LENGTH,
} from '@/lib/reviews'
import { identityMeta } from '@/lib/taxonomy'
import { cn } from '@/lib/utils'
import { useAppActions, useAppData } from '@/store/AppDataProvider'
import type { Review } from '@/types/domain'

export interface ReviewListProps {
  readonly reviews: readonly Review[]
  /** Show the skill each review belongs to (community feed). */
  readonly showSkill?: boolean
  readonly emptyTitle: string
  readonly emptyBody: string
  readonly className?: string
}

/** Local + seeded reviews with author links and helpful votes. */
export function ReviewList({
  reviews,
  showSkill = false,
  emptyTitle,
  emptyBody,
  className,
}: ReviewListProps) {
  const { t, locale } = useI18n()
  const { skills, helpfulReviewIds } = useAppData()
  const { toggleReviewHelpful } = useAppActions()

  if (reviews.length === 0) {
    return (
      <div
        className={cn(
          'flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-border-subtle bg-surface-muted/30 px-4 py-6 text-center',
          className,
        )}
      >
        <MessageSquare className="size-5 text-muted" aria-hidden="true" />
        <p className="text-sm font-semibold text-foreground">{emptyTitle}</p>
        <p className="max-w-md text-xs text-muted">{emptyBody}</p>
      </div>
    )
  }

  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {reviews.map((review) => {
        const author = findProfile(review.authorId)
        const skill = skills.find((entry) => entry.id === review.skillId)
        const isYou = review.authorId === currentProfileId
        const identity = identityMeta[author?.identityColor ?? 'violet']
        const voted = helpfulReviewIds.has(review.id)
        const name = author?.displayName ?? review.authorId
        const profileHref = isYou ? '/profile' : `/community/${review.authorId}`
        const total = helpfulTotal(review, voted)

        return (
          <li
            key={review.id}
            data-testid="review-item"
            className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface p-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Link
                to={profileHref}
                className="group flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold',
                    identity.avatar,
                  )}
                >
                  {name.slice(0, 1)}
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold text-foreground group-hover:text-primary">
                      {name}
                    </span>
                    {isYou ? <Badge tone="primary">{t('community.reviews.you')}</Badge> : null}
                  </span>
                  <span className="block truncate text-[10px] text-muted">{author?.handle}</span>
                </span>
              </Link>

              <div className="flex flex-col items-end gap-1">
                <StarRating value={review.rating} label={t('community.reviewForm.rating')} />
                <span className="text-[10px] text-muted">
                  {formatDateShort(locale, review.createdAt.slice(0, 10))}
                </span>
              </div>
            </div>

            {showSkill ? (
              <p className="text-[11px] font-semibold text-primary">
                {skill ? skill.name[locale] : t('community.reviews.deletedSkill')}
              </p>
            ) : null}

            <p className="text-sm leading-relaxed text-foreground">{review.body[locale]}</p>

            <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
              <span className="text-[10px] text-muted">
                {isYou ? t('community.reviewForm.hint') : t('community.reviews.demo')}
              </span>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={voted}
                aria-label={t(voted ? 'community.reviews.helpfulOff' : 'community.reviews.helpfulOn', {
                  name,
                })}
                onClick={() => toggleReviewHelpful(review.id)}
                className={cn('gap-1.5 text-xs', voted && 'text-primary')}
              >
                <ThumbsUp
                  className={cn('size-3.5', voted && 'fill-current')}
                  aria-hidden="true"
                />
                <span className="tabular-nums">{total}</span>
                <span>{t('community.reviews.helpful')}</span>
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export interface ReviewComposerProps {
  readonly skillId: string
}

/**
 * One review per profile per skill. Submitting again updates the existing
 * review, and the form refuses to save an empty rating or body.
 */
export function ReviewComposer({ skillId }: ReviewComposerProps) {
  const { t } = useI18n()
  const { data, profile } = useAppData()
  const { addReview } = useAppActions()
  const showToast = useToast()

  const existing = data.reviews.find(
    (review) => review.skillId === skillId && review.authorId === profile.id,
  )
  const [rating, setRating] = useState(existing?.rating ?? 0)
  const [body, setBody] = useState(existing?.body.en ?? '')
  const [showRatingError, setShowRatingError] = useState(false)
  const [showBodyError, setShowBodyError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ratingInvalid = !Number.isInteger(rating) || rating < 1 || rating > 5
    const trimmed = body.trim()
    const bodyInvalid = trimmed.length < MIN_REVIEW_LENGTH || trimmed.length > MAX_REVIEW_LENGTH
    setShowRatingError(ratingInvalid)
    setShowBodyError(bodyInvalid)
    if (ratingInvalid || bodyInvalid) return

    const review = createLocalReview(skillId, profile.id, { rating, body })
    if (!review) return

    addReview(review)
    showToast({
      message: existing ? t('community.reviewForm.updated') : t('community.reviewForm.saved'),
      tone: 'success',
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface-muted/30 p-3"
    >
      <h4 className="text-xs font-bold tracking-wide text-muted uppercase">
        {existing ? t('community.reviewForm.updateTitle') : t('community.reviewForm.title')}
      </h4>

      <div className="flex flex-col gap-1">
        <StarRating
          value={rating}
          onChange={(value) => {
            setRating(value)
            setShowRatingError(false)
          }}
          label={t('community.reviewForm.rating')}
          size="md"
        />
        {showRatingError ? (
          <p role="alert" className="text-[11px] font-medium text-danger">
            {t('community.reviewForm.ratingError')}
          </p>
        ) : null}
      </div>

      <Textarea
        label={t('community.reviewForm.body')}
        value={body}
        onChange={(event) => {
          setBody(event.target.value)
          setShowBodyError(false)
        }}
        placeholder={t('community.reviewForm.bodyPlaceholder')}
        error={showBodyError ? t('community.reviewForm.bodyError') : undefined}
        rows={3}
        maxLength={MAX_REVIEW_LENGTH}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="max-w-sm text-[10px] text-muted">{t('community.reviewForm.hint')}</p>
        <Button type="submit" size="sm">
          {existing ? t('community.reviewForm.update') : t('community.reviewForm.submit')}
        </Button>
      </div>
    </form>
  )
}
