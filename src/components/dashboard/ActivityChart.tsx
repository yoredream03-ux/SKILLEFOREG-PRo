import { useI18n } from '@/hooks/useI18n'
import { formatNumber, formatWeekday } from '@/lib/i18n'
import type { ChartPoint } from '@/services/dashboard'

export function ActivityChart({ points }: { points: readonly ChartPoint[] }) {
  const { t, locale } = useI18n()
  const max = Math.max(...points.map((point) => point.value), 1)

  return (
    <figure className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="chart-title" className="text-base font-bold">
          {t('dashboard.chart.title')}
        </h3>
        <p className="text-xs text-muted">{t('dashboard.chart.lead')}</p>
      </div>

      <div className="flex h-44 items-end gap-1.5 sm:gap-2" aria-hidden="true">
        {points.map((point, index) => (
          <div key={point.date} className="flex h-full flex-1 flex-col justify-end gap-2">
            <div
              className="chart-bar w-full rounded-t-md bg-gradient-to-t from-primary/50 to-primary"
              style={{
                height: `${Math.max((point.value / max) * 100, 4)}%`,
                animationDelay: `${index * 55}ms`,
              }}
            />
            <span className="text-center text-[10px] font-medium text-muted sm:text-xs">
              {formatWeekday(locale, point.date)}
            </span>
          </div>
        ))}
      </div>

      <table className="sr-only">
        <caption>{t('dashboard.chart.title')}: {t('dashboard.chart.lead')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('dashboard.table.time')}</th>
            <th scope="col">{t('dashboard.metric.activeUsers')}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}>
              <td>{formatWeekday(locale, point.date)}</td>
              <td>{formatNumber(locale, point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
