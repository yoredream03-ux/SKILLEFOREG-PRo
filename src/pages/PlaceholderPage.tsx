import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Progress } from '@/components/ui/Progress'
import { useI18n } from '@/hooks/useI18n'
import { useSEO } from '@/hooks/useSEO'
import type { TranslationKey } from '@/lib/i18n'

export interface PlaceholderPageProps {
  readonly titleKey: TranslationKey
  readonly bodyKey: TranslationKey
  readonly icon: LucideIcon
  readonly phase: number
}

const TOTAL_PHASES = 8
const COMPLETED_PHASES = 3

/**
 * Honest placeholder for sections scheduled in later phases.
 * Renders no interactive controls that pretend to work.
 */
export function PlaceholderPage({ titleKey, bodyKey, icon, phase }: PlaceholderPageProps) {
  const { t } = useI18n()
  useSEO({ title: `${t(titleKey)} — SkillForge OS`, description: t(bodyKey) })

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">{t('placeholder.badge', { phase })}</Badge>
        <Badge tone="neutral" withDot>
          {t('common.demo')}
        </Badge>
        <Badge tone="neutral">{t('common.localOnly')}</Badge>
      </div>

      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t(titleKey)}</h1>
        <p className="max-w-2xl text-base text-muted">{t(bodyKey)}</p>
      </div>

      <Card className="flex flex-col gap-5">
        <EmptyState icon={icon} title={t('placeholder.roadmap')} description={t('placeholder.note')} />

        <div className="flex flex-col gap-2">
          <Progress
            label={t('placeholder.roadmap')}
            value={COMPLETED_PHASES}
            max={TOTAL_PHASES}
            tone="secondary"
            showValue
          />
          <p className="text-xs text-muted">
            {t('placeholder.progress', { done: COMPLETED_PHASES, total: TOTAL_PHASES })}
          </p>
        </div>

        <p className="border-t border-border-subtle pt-4 text-xs text-muted">{t('placeholder.demoNote')}</p>
      </Card>
    </div>
  )
}
