import {
  BadgeCheck,
  BookmarkCheck,
  BookmarkPlus,
  Download,
  Info,
  Pencil,
  Star,
  Trash2,
  Users,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { MarkdownView } from '@/components/ui/MarkdownView'
import { Modal } from '@/components/ui/Modal'
import { StarRating } from '@/components/ui/StarRating'
import { ReviewComposer, ReviewList } from '@/features/community/ReviewList'
import { useI18n } from '@/hooks/useI18n'
import { formatCompactNumber, formatDateShort, formatNumber } from '@/lib/i18n'
import { rankForXp, rankInfo } from '@/lib/rank'
import { reviewSummary, reviewsForSkill } from '@/lib/reviews'
import { categoryMeta, identityMeta, levelKeys } from '@/lib/taxonomy'
import { cn } from '@/lib/utils'
import { useAppData } from '@/store/AppDataProvider'
import type { Skill, UserProfile } from '@/types/domain'

export interface SkillDetailModalProps {
  readonly skill: Skill | null
  readonly author: UserProfile | null
  readonly saved: boolean
  readonly favorited?: boolean
  readonly onClose: () => void
  readonly onToggleSaved: () => void
  readonly onToggleFavorite?: () => void
  readonly onExport?: () => void
  readonly onEdit?: () => void
  readonly onDelete?: () => void
}

export function SkillDetailModal({
  skill,
  author,
  saved,
  favorited = false,
  onClose,
  onToggleSaved,
  onToggleFavorite,
  onExport,
  onEdit,
  onDelete,
}: SkillDetailModalProps) {
  const { t, locale } = useI18n()
  const { data } = useAppData()

  if (!skill) return null

  const category = categoryMeta[skill.category]
  const rank = author ? rankInfo(rankForXp(author.xp)) : null
  const identity = author ? identityMeta[author.identityColor] : null
  const summary = reviewSummary(skill, data.reviews)
  const localReviews = reviewsForSkill(skill.id, data.reviews)

  return (
    <Modal
      open
      onClose={onClose}
      title={skill.name[locale]}
      description={skill.tagline[locale]}
      size="lg"
      closeLabel={t('common.close')}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            {t('overview.detail.close')}
          </Button>
          {onToggleFavorite ? (
            <Button
              variant="secondary"
              onClick={onToggleFavorite}
              aria-pressed={favorited}
            >
              <Star className={cn('size-4', favorited && 'fill-current')} aria-hidden="true" />
              {favorited ? t('marketplace.card.favoriteOn') : t('marketplace.card.favoriteOff')}
            </Button>
          ) : null}
          <Button variant={saved ? 'secondary' : 'primary'} onClick={onToggleSaved}>
            {saved ? (
              <BookmarkCheck className="size-4" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="size-4" aria-hidden="true" />
            )}
            {saved ? t('overview.card.saved') : t('overview.card.add')}
          </Button>
          {onExport ? (
            <Button variant="secondary" onClick={onExport}>
              <Download className="size-4" aria-hidden="true" />
              {t('marketplace.detail.download')}
            </Button>
          ) : null}
          {skill.ownedByUser && onEdit && onDelete ? (
            <>
              <Button variant="secondary" onClick={onEdit}>
                <Pencil className="size-4" aria-hidden="true" />
                {t('overview.card.edit')}
              </Button>
              <Button variant="danger" onClick={onDelete}>
                <Trash2 className="size-4" aria-hidden="true" />
                {t('overview.card.delete')}
              </Button>
            </>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn('inline-flex items-center rounded-pill border px-2.5 py-1 text-xs font-bold', category.chip)}>
            {t(category.labelKey)}
          </span>
          <Badge tone="neutral">{t(levelKeys[skill.level])}</Badge>
          {skill.verified ? (
            <Badge tone="primary">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              {t('overview.card.verified')}
            </Badge>
          ) : null}
          {skill.ownedByUser ? <Badge tone="primary">{t('overview.card.owned')}</Badge> : null}
          <Badge tone="neutral">v{skill.version}</Badge>
        </div>

        {author && rank && identity ? (
          <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface-muted/50 p-3">
            <span
              aria-hidden="true"
              className={cn('grid size-10 shrink-0 place-items-center rounded-full text-sm font-black', identity.avatar)}
            >
              {author.displayName.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">{author.displayName}</p>
              <p className="text-[11px] text-muted">{author.handle}</p>
            </div>
            <span className={cn('shrink-0 rounded-pill border px-2 py-0.5 text-[11px] font-bold', rank.badge)}>
              {t(rank.labelKey)}
            </span>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-xl border border-border-subtle p-3">
            <span className="text-[11px] text-muted">{t('overview.card.ratingLabel')}</span>
            <div className="flex items-center gap-2">
              <StarRating value={skill.rating} label={t('overview.card.ratingLabel')} />
              <span className="text-sm font-bold tabular-nums text-foreground">
                {formatNumber(locale, skill.rating, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
              </span>
            </div>
            <span className="text-[11px] text-muted">
              {t('overview.card.reviews', { count: formatNumber(locale, skill.reviewCount) })}
            </span>
          </div>
          <div className="flex flex-col gap-1.5 rounded-xl border border-border-subtle p-3">
            <span className="text-[11px] text-muted">{t('overview.detail.uses')}</span>
            <span className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Users className="size-4 text-muted" aria-hidden="true" />
              {formatCompactNumber(locale, skill.usageCount)}
            </span>
            <span className="text-[11px] text-muted">{t('overview.card.updated', { date: formatDateShort(locale, skill.updatedAt) })}</span>
          </div>
        </div>

        <section className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-foreground">{t('overview.detail.about')}</h3>
          <p className="text-sm leading-relaxed text-muted">{skill.description[locale]}</p>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-bold text-foreground">{t('overview.detail.details')}</h3>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle pb-2">
              <dt className="text-xs text-muted">{t('overview.detail.version')}</dt>
              <dd className="font-semibold text-foreground">{skill.version}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle pb-2">
              <dt className="text-xs text-muted">{t('overview.detail.updated')}</dt>
              <dd className="font-semibold text-foreground">{formatDateShort(locale, skill.updatedAt)}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-muted">{t('overview.detail.compatibility')}</p>
            <ul className="flex flex-wrap gap-1.5">
              {skill.compatibility.map((entry) => (
                <li key={entry} className="rounded-md border border-border-subtle bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground">
                  {entry}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-muted">{t('overview.detail.requirements')}</p>
            <ul className="list-inside list-disc text-xs leading-relaxed text-foreground">
              {skill.requirements.map((entry) => (
                <li key={entry.en}>{entry[locale]}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-xs text-muted">{t('overview.detail.tags')}</p>
            <ul className="flex flex-wrap gap-1.5">
              {skill.tags.map((tag) => (
                <li key={tag} className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-muted">
                  #{tag}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {skill.content ? (
          <section className="flex flex-col gap-2">
            <h3 className="text-sm font-bold text-foreground">{t('marketplace.detail.preview')}</h3>
            <MarkdownView
              content={skill.content}
              headingOffset={2}
              className="max-h-56 overflow-y-auto rounded-xl border border-border-subtle bg-surface-muted/50 p-3"
            />
          </section>
        ) : null}

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-foreground">{t('community.reviews.title')}</h3>
            <Badge tone="neutral">
              {summary.usingCatalog
                ? t('community.reviews.catalogCount', {
                    count: formatNumber(locale, summary.count),
                  })
                : t('community.reviews.workspaceCount', { count: summary.count })}
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StarRating value={summary.average} label={t('community.reviewForm.rating')} />
            <span className="text-base font-black tabular-nums text-foreground">
              {formatNumber(locale, summary.average, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          </div>

          {summary.usingCatalog ? (
            <p className="text-[11px] leading-relaxed text-muted">
              {t('community.reviews.catalogNote')}
            </p>
          ) : null}

          <ReviewComposer key={skill.id} skillId={skill.id} />

          <ReviewList
            reviews={localReviews}
            emptyTitle={t('community.reviews.emptyTitle')}
            emptyBody={t('community.reviews.emptyBody')}
          />
        </section>

        <p className="flex items-start gap-2 rounded-xl border border-border-subtle bg-surface-muted/50 p-3 text-[11px] text-muted">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('overview.detail.demoNote')}
        </p>
      </div>
    </Modal>
  )
}
