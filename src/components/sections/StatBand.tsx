import { Container } from '@/components/ui/Container'
import { useI18n } from '@/hooks/useI18n'
import { stats, type Stat } from '@/lib/content'
import { formatNumber, formatPercent } from '@/lib/i18n'

function formatStat(locale: 'en' | 'ar', stat: Stat): string {
  switch (stat.format) {
    case 'compact':
      return formatNumber(locale, stat.value, { notation: 'compact', maximumFractionDigits: 1 })
    case 'percent':
      return formatPercent(locale, stat.value, Number.isInteger(stat.value * 100) ? 0 : 1)
    case 'ratio':
      return formatNumber(locale, stat.value, { maximumFractionDigits: 1 })
  }
}

export function StatBand() {
  const { t, locale } = useI18n()

  return (
    <section aria-label={t('features.eyebrow')} className="border-y border-border-subtle bg-surface">
      <Container className="grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
        {stats.map((stat) => (
          <dl key={stat.id} className="flex flex-col-reverse items-center gap-1 text-center md:items-start md:text-start">
            <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{t(stat.labelKey)}</dt>
            <dd className="text-2xl font-extrabold tabular-nums sm:text-3xl">{formatStat(locale, stat)}</dd>
          </dl>
        ))}
      </Container>
    </section>
  )
}
