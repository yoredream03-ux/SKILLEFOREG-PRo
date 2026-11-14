import { ArrowRight, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useI18n } from '@/hooks/useI18n'

export function Hero() {
  const { t } = useI18n()

  return (
    <section className="hero-glow relative overflow-hidden" aria-labelledby="hero-title">
      <div className="surface-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <Container className="relative flex flex-col items-center py-16 text-center sm:py-24">
        <Badge tone="primary" withDot className="animate-fade-in">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {t('hero.badge')}
        </Badge>

        <h1
          id="hero-title"
          className="mt-6 max-w-4xl animate-fade-up text-4xl font-extrabold tracking-tight sm:text-6xl"
        >
          {t('hero.title')} <span className="text-gradient block sm:inline">{t('hero.titleAccent')}</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-base text-muted sm:text-lg">
          {t('hero.lead')}
        </p>

        <div className="mt-8 flex w-full animate-fade-up flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <ButtonLink to="/dashboard" size="lg" className="w-full sm:w-auto">
            {t('hero.ctaPrimary')}
            <ArrowRight className="size-4 rtl:rotate-180" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink to="/pricing" variant="secondary" size="lg" className="w-full sm:w-auto">
            {t('hero.ctaSecondary')}
          </ButtonLink>
        </div>

        <p className="mt-6 text-xs text-muted">{t('hero.note')}</p>
      </Container>
    </section>
  )
}
