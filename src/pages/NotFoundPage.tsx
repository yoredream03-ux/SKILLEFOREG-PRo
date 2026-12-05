import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { useI18n } from '@/hooks/useI18n'
import { useSEO } from '@/hooks/useSEO'

export function NotFoundPage() {
  const { t } = useI18n()
  useSEO({ title: t('notFound.title'), description: t('notFound.body'), noindex: true })

  return (
    <Container className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 py-16 text-center">
      <p className="text-gradient text-7xl font-black tracking-tight sm:text-8xl">404</p>
      <h1 className="text-2xl font-extrabold sm:text-3xl">{t('notFound.title')}</h1>
      <p className="max-w-md text-muted">{t('notFound.body')}</p>
      <ButtonLink to="/" className="mt-2">
        {t('common.backHome')}
      </ButtonLink>
    </Container>
  )
}
