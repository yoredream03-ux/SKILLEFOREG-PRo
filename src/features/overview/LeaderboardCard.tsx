import { Card } from '@/components/ui/Card'
import { currentProfileId, demoProfiles } from '@/data/demo'
import { useI18n } from '@/hooks/useI18n'
import { formatCompactNumber } from '@/lib/i18n'
import { rankForXp, rankInfo } from '@/lib/rank'
import { identityMeta } from '@/lib/taxonomy'
import { cn } from '@/lib/utils'

/** Small local leaderboard: demo profiles only, sorted by XP. */
export function LeaderboardCard({ className }: { readonly className?: string }) {
  const { t, locale } = useI18n()
  const top = [...demoProfiles].sort((a, b) => b.xp - a.xp).slice(0, 3)

  return (
    <Card className={cn('flex flex-col gap-3 p-5', className)}>
      <div>
        <h2 className="text-sm font-bold text-foreground">{t('overview.leaderboard.title')}</h2>
        <p className="text-[11px] text-muted">{t('overview.leaderboard.subtitle')}</p>
      </div>

      <ol className="flex flex-col gap-1">
        {top.map((profile, index) => {
          const rank = rankForXp(profile.xp)
          const info = rankInfo(rank)
          const identity = identityMeta[profile.identityColor]
          const isYou = profile.id === currentProfileId
          return (
            <li
              key={profile.id}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-2 py-1.5',
                isYou ? 'border-primary/30 bg-primary/5' : 'border-transparent',
              )}
            >
              <span className="sr-only">{t('overview.leaderboard.rankLabel', { position: index + 1 })}</span>
              <span className="w-4 text-center text-[11px] font-bold tabular-nums text-muted">{index + 1}</span>
              <span
                aria-hidden="true"
                className={cn('grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-bold', identity.avatar)}
              >
                {profile.displayName.slice(0, 1)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-xs font-semibold text-foreground">
                  {profile.displayName}
                  {isYou ? (
                    <span className="rounded-pill bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold text-primary">
                      {t('overview.leaderboard.you')}
                    </span>
                  ) : null}
                </p>
                <p className="text-[10px] text-muted">
                  {t(info.labelKey)} · {formatCompactNumber(locale, profile.xp)} XP
                </p>
              </div>
              <span className={cn('size-1.5 shrink-0 rounded-full', identity.dot)} aria-hidden="true" />
            </li>
          )
        })}
      </ol>

      <p className="mt-auto border-t border-border-subtle pt-2 text-[10px] text-muted">
        {t('overview.demoBanner')}
      </p>
    </Card>
  )
}
