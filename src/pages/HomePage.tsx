import { CtaBand } from '@/components/sections/CtaBand'
import { FeatureGrid } from '@/components/sections/FeatureGrid'
import { Hero } from '@/components/sections/Hero'
import { StatBand } from '@/components/sections/StatBand'
import { useI18n } from '@/hooks/useI18n'
import { useSEO } from '@/hooks/useSEO'

export function HomePage() {
  const { t } = useI18n()
  useSEO({ title: t('seo.home.title'), description: t('seo.home.description'), path: '/' })

  return (
    <>
      <Hero />
      <StatBand />
      <FeatureGrid />
      <CtaBand />
    </>
  )
}
