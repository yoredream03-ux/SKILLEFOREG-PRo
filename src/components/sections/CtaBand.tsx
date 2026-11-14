import { ArrowUpRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useI18n } from '@/hooks/useI18n'

export function CtaBand() {
  const { t } = useI18n()

  return (
    <section className="pb-16 sm:pb-24" aria-labelledby="cta-title">
      <Container>
        <div className="hero-glow relative overflow-hidden rounded-card border border-border-subtle bg-surface px-6 py-12 text-center shadow-card sm:px-12">
          <h2 id="cta-title" className="text-2xl font-extrabold sm:text-3xl">
            {t('cta.title')}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">{t('cta.body')}</p>
          <ButtonLink to="/dashboard" size="lg" className="mt-7">
            {t('cta.button')}
            <ArrowUpRight className="size-4 rtl:rotate-90" aria-hidden="true" />
          </ButtonLink>
          <p className="mt-4 text-xs text-muted">{t('cta.note')}</p>
        </div>
      </Container>
    </section>
  )
}
