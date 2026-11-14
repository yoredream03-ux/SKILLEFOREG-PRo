import { TrendingDown, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/lib/utils'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/i18n'
import type { Metric } from '@/services/dashboard'

function formatValue(locale: 'en' | 'ar', metric: Metric): string {
  switch (metric.format) {
    case 'currency':
      return formatCurrency(locale, metric.value)
    case 'percent':
      return formatPercent(locale, metric.value, 2)
    case 'number':
      return formatNumber(locale, metric.value)
  }
}

export function MetricCard({ metric }: { metric: Metric }) {
  const { t, locale } = useI18n()
  const isPositive = metric.delta >= 0
  const TrendIcon = isPositive ? TrendingUp : TrendingDown

  return (
    <Card className="flex flex-col gap-3 p-5">
      <p className="text-sm font-medium text-muted">{t(metric.labelKey)}</p>
      <p className="text-2xl font-extrabold tabular-nums sm:text-3xl">{formatValue(locale, metric)}</p>
      <p
        className={cn(
          'flex items-center gap-1.5 text-xs font-semibold',
          isPositive ? 'text-success' : 'text-danger',
        )}
      >
        <TrendIcon className="size-3.5 rtl:scale-x-[-1]" aria-hidden="true" />
        <span className="tabular-nums">
          {isPositive ? '+' : ''}
          {formatPercent(locale, metric.delta / 100, 1)}
        </span>
        <span className="font-normal text-muted">{t('dashboard.vsPrevious')}</span>
      </p>
    </Card>
  )
}
