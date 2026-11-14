import { RefreshCw } from 'lucide-react'
import { ActivityChart } from '@/components/dashboard/ActivityChart'
import { ActivityList } from '@/components/dashboard/ActivityList'
import { MetricCard } from '@/components/dashboard/MetricCard'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDashboard } from '@/hooks/useDashboard'
import { useI18n } from '@/hooks/useI18n'
import { useSEO } from '@/hooks/useSEO'
import { formatTime } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { RangeKey } from '@/services/dashboard'
import type { TranslationKey } from '@/lib/i18n'

const ranges: readonly { key: RangeKey; labelKey: TranslationKey }[] = [
  { key: '7d', labelKey: 'dashboard.range.7d' },
  { key: '30d', labelKey: 'dashboard.range.30d' },
  { key: '90d', labelKey: 'dashboard.range.90d' },
]

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <Card key={key} className="flex flex-col gap-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3 w-20" />
          </Card>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <Skeleton className="h-56 w-full" />
        </Card>
        <Card className="lg:col-span-2">
          <Skeleton className="h-56 w-full" />
        </Card>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { t, locale } = useI18n()
  useSEO({ title: t('seo.dashboard.title'), description: t('seo.dashboard.description'), path: '/dashboard' })

  const { status, data, error, range, setRange, refresh } = useDashboard()
  const isRefreshing = status === 'refreshing'

  return (
    <>
      <PageHeader title={t('dashboard.title')} lead={t('dashboard.lead')}>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <div
            role="group"
            aria-label={t('dashboard.rangeLabel')}
            className="inline-flex w-fit rounded-full border border-border-subtle bg-surface-muted p-1"
          >
            {ranges.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setRange(option.key)}
                aria-pressed={range === option.key}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  range === option.key
                    ? 'bg-surface text-foreground shadow-card'
                    : 'text-muted hover:text-foreground',
                )}
              >
                {t(option.labelKey)}
              </button>
            ))}
          </div>

          <Button variant="secondary" size="sm" onClick={refresh} isLoading={isRefreshing}>
            {isRefreshing ? (
              t('dashboard.refreshing')
            ) : (
              <>
                <RefreshCw className="size-4" aria-hidden="true" />
                {t('dashboard.refresh')}
              </>
            )}
          </Button>

          {data ? (
            <p className="text-xs text-muted" aria-live="polite">
              {t('dashboard.updated', { time: formatTime(locale, data.generatedAt) })}
            </p>
          ) : null}
        </div>
      </PageHeader>

      <Container className="flex flex-col gap-6 py-10">
        {status === 'error' ? (
          <Card role="alert" className="flex flex-col items-start gap-3 border-danger/40">
            <h2 className="text-lg font-bold">{t('common.errorTitle')}</h2>
            <p className="text-sm text-muted">{error ?? t('common.errorBody')}</p>
            <Button onClick={refresh} size="sm">
              {t('common.retry')}
            </Button>
          </Card>
        ) : null}

        {!data && status !== 'error' ? <DashboardSkeleton /> : null}

        {data ? (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.metrics.map((metric) => (
                <li key={metric.id}>
                  <MetricCard metric={metric} />
                </li>
              ))}
            </ul>

            <div className="grid gap-6 lg:grid-cols-5">
              <Card className="lg:col-span-3">
                <ActivityChart points={data.chart} />
              </Card>
              <Card className="lg:col-span-2">
                <ActivityList events={data.activity} />
              </Card>
            </div>

            <p className="text-xs text-muted">{t('dashboard.mockNote')}</p>
          </>
        ) : null}
      </Container>
    </>
  )
}
