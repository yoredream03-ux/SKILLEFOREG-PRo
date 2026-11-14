import { Check, ChevronDown } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { useI18n } from '@/hooks/useI18n'
import { useSEO } from '@/hooks/useSEO'
import { faqs, plans, type Plan } from '@/lib/content'
import { formatCurrency } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function PricingPage() {
  const { t, locale } = useI18n()
  useSEO({ title: t('seo.pricing.title'), description: t('seo.pricing.description'), path: '/pricing' })

  function planPrice(plan: Plan): string {
    if (plan.priceMonthly === null) return t('pricing.custom')
    if (plan.priceMonthly === 0) return t('common.free')
    return formatCurrency(locale, plan.priceMonthly)
  }

  return (
    <>
      <PageHeader eyebrow={t('pricing.eyebrow')} title={t('pricing.title')} lead={t('pricing.lead')}>
        <p className="text-xs text-muted">{t('pricing.billingNote')}</p>
      </PageHeader>

      <Container className="flex flex-col gap-16 py-12 sm:py-16">
        <ul className="grid items-stretch gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <li key={plan.id} className="flex">
              <Card
                className={cn(
                  'relative flex h-full w-full flex-col gap-6',
                  plan.highlighted && 'ring-2 ring-primary',
                )}
              >
                {plan.highlighted ? (
                  <Badge tone="primary" className="absolute -top-3 start-6">
                    {t('pricing.mostPopular')}
                  </Badge>
                ) : null}

                <div className="flex flex-col gap-2">
                  <h2 className="text-lg font-bold">{t(plan.nameKey)}</h2>
                  <p className="text-sm text-muted">{t(plan.descKey)}</p>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-4xl font-extrabold tracking-tight tabular-nums">
                    {planPrice(plan)}
                  </span>
                  {plan.priceMonthly !== null && plan.priceMonthly > 0 ? (
                    <span className="text-xs text-muted">
                      {t('common.perMonth')} · {t('pricing.perSeat')}
                    </span>
                  ) : null}
                </div>

                <ul className="flex flex-1 flex-col gap-2.5">
                  {plan.featureKeys.map((key) => (
                    <li key={key} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>

                <ButtonLink
                  to="/dashboard"
                  variant={plan.highlighted ? 'primary' : 'secondary'}
                  className="w-full"
                >
                  {t(plan.ctaKey)}
                </ButtonLink>
              </Card>
            </li>
          ))}
        </ul>

        <section aria-labelledby="faq-title">
          <SectionHeading title={t('pricing.faqTitle')} titleId="faq-title" align="center" />
          <div className="mx-auto mt-8 max-w-3xl border-t border-border-subtle">
            {faqs.map((faq) => (
              <details key={faq.id} className="group border-b border-border-subtle py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-sm font-semibold sm:text-base">
                  {t(faq.questionKey)}
                  <ChevronDown
                    className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{t(faq.answerKey)}</p>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </>
  )
}
