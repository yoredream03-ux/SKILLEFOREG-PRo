import { Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { useCountUp } from '@/hooks/useCountUp'
import { useI18n } from '@/hooks/useI18n'
import { formatNumber } from '@/lib/i18n'
import type { TranslationKey } from '@/lib/i18n'
import { rankForXp, rankInfo, rankProgress } from '@/lib/rank'
import { identityMeta } from '@/lib/taxonomy'
import { cn } from '@/lib/utils'
import type { UserProfile } from '@/types/domain'
import { XpBar } from './XpBar'

export interface RankCardProps {
  readonly profile: UserProfile
  readonly className?: string
}

/** Rank is derived from XP, never from identity colour. */
export function RankCard({ profile, className }: RankCardProps) {
  const { t, locale } = useI18n()
  const progress = rankProgress(profile.xp)
  const info = rankInfo(rankForXp(profile.xp))
  const identity = identityMeta[profile.identityColor]
  const animatedXp = useCountUp(profile.xp)
  const nextLabel = progress.next ? t(rankInfo(progress.next).labelKey) : null

  return (
    <Card
      data-testid="rank-card"
      className={cn('relative flex flex-col gap-5 overflow-hidden p-5 sm:p-6', className)}
    >
      <h2 className="sr-only">{t('overview.rank.title')}</h2>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-24 -end-20 size-56 rounded-full blur-3xl opacity-60',
          identity.orb,
        )}
      />

      <div className="relative flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'grid size-12 shrink-0 place-items-center rounded-2xl text-lg font-black shadow-card',
            identity.avatar,
          )}
        >
          {profile.displayName.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-base font-bold text-foreground">{profile.displayName}</p>
            <span className={cn('rounded-pill border px-2 py-0.5 text-[11px] font-bold', info.badge)}>
              {t(info.labelKey)}
            </span>
          </div>
          <p className="text-xs text-muted">{profile.handle}</p>
        </div>
        <Badge tone="neutral" withDot className="shrink-0">
          {t('common.demo')}
        </Badge>
      </div>

      <div className="relative flex flex-col gap-3">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
            {t('overview.metric.xp')}
          </p>
          <div className="flex items-end gap-2" aria-hidden="true">
            <span className="text-4xl font-black tracking-tight tabular-nums text-foreground">
              {formatNumber(locale, animatedXp)}
            </span>
            <span className="pb-1 text-xs font-bold text-muted">XP</span>
          </div>
          <span className="sr-only">{t('overview.rank.xpTotal', { xp: formatNumber(locale, profile.xp) })}</span>
        </div>

        <XpBar
          progress={progress}
          label={
            nextLabel
              ? t('overview.rank.progressLabel', { rank: nextLabel })
              : t('overview.rank.max')
          }
          caption={
            nextLabel
              ? t('overview.rank.remaining', {
                  xp: formatNumber(locale, progress.remaining),
                  rank: nextLabel,
                })
              : t('overview.rank.max')
          }
        />
      </div>

      <dl className="relative grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border-subtle bg-surface-muted/50 p-3">
          <dt className="text-[11px] text-muted">{t('overview.metric.published')}</dt>
          <dd className="text-lg font-bold tabular-nums text-foreground">
            {formatNumber(locale, profile.publishedSkills)}
          </dd>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface-muted/50 p-3">
          <dt className="text-[11px] text-muted">{t('overview.metric.reputation')}</dt>
          <dd className="text-lg font-bold tabular-nums text-foreground">
            {formatNumber(locale, profile.reputation)}
          </dd>
        </div>
      </dl>

      <div className="relative">
        <p className="mb-2 text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
          {t('overview.rank.badges')}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {profile.achievements.slice(0, 3).map((id) => (
            <li key={id}>
              <span className={cn('inline-flex items-center gap-1 rounded-pill border px-2 py-1 text-[11px] font-semibold', identity.soft)}>
                <Sparkles className="size-3" aria-hidden="true" />
                {t(`overview.achievement.${id}` as TranslationKey)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative mt-auto border-t border-border-subtle pt-3 text-[11px] text-muted">
        {t('overview.rank.demo')}
      </p>
    </Card>
  )
}
