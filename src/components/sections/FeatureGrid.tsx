import { Card } from '@/components/ui/Card'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { useI18n } from '@/hooks/useI18n'
import { features } from '@/lib/content'

export function FeatureGrid() {
  const { t } = useI18n()

  return (
    <section className="py-16 sm:py-24" aria-labelledby="features-title">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          eyebrow={t('features.eyebrow')}
          title={t('features.title')}
          titleId="features-title"
          lead={t('features.lead')}
          align="center"
        />

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <li key={feature.id} style={{ animationDelay: `${index * 60}ms` }} className="animate-fade-up">
                <Card interactive className="flex h-full flex-col gap-4 p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold">{t(feature.titleKey)}</h3>
                  <p className="text-sm leading-relaxed text-muted">{t(feature.bodyKey)}</p>
                </Card>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
