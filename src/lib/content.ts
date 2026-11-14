import {
  Accessibility,
  Gauge,
  Languages,
  Layers,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n'

export interface NavItem {
  readonly labelKey: TranslationKey
  readonly href: string
}

export const navItems: readonly NavItem[] = [
  { labelKey: 'nav.home', href: '/' },
  { labelKey: 'nav.pricing', href: '/pricing' },
  { labelKey: 'nav.dashboard', href: '/dashboard' },
]

export interface Feature {
  readonly id: string
  readonly icon: LucideIcon
  readonly titleKey: TranslationKey
  readonly bodyKey: TranslationKey
}

export const features: readonly Feature[] = [
  { id: 'performance', icon: Gauge, titleKey: 'feature.performance.title', bodyKey: 'feature.performance.body' },
  {
    id: 'accessibility',
    icon: Accessibility,
    titleKey: 'feature.accessibility.title',
    bodyKey: 'feature.accessibility.body',
  },
  {
    id: 'bilingual',
    icon: Languages,
    titleKey: 'feature.bilingual.title',
    bodyKey: 'feature.bilingual.body',
  },
  { id: 'design', icon: Layers, titleKey: 'feature.design.title', bodyKey: 'feature.design.body' },
  { id: 'security', icon: ShieldCheck, titleKey: 'feature.security.title', bodyKey: 'feature.security.body' },
  { id: 'dx', icon: Wrench, titleKey: 'feature.dx.title', bodyKey: 'feature.dx.body' },
]

export type StatFormat = 'compact' | 'percent' | 'ratio'

export interface Stat {
  readonly id: string
  readonly value: number
  readonly format: StatFormat
  readonly labelKey: TranslationKey
}

export const stats: readonly Stat[] = [
  { id: 'teams', value: 12400, format: 'compact', labelKey: 'stats.activeTeams' },
  { id: 'uptime', value: 0.999, format: 'percent', labelKey: 'stats.uptime' },
  { id: 'countries', value: 38, format: 'compact', labelKey: 'stats.countries' },
  { id: 'satisfaction', value: 0.98, format: 'percent', labelKey: 'stats.satisfaction' },
]

export interface Plan {
  readonly id: string
  readonly nameKey: TranslationKey
  readonly descKey: TranslationKey
  readonly ctaKey: TranslationKey
  /** Monthly price per seat in USD. `null` means "contact us". */
  readonly priceMonthly: number | null
  readonly highlighted: boolean
  readonly featureKeys: readonly TranslationKey[]
}

export const plans: readonly Plan[] = [
  {
    id: 'starter',
    nameKey: 'plan.starter.name',
    descKey: 'plan.starter.desc',
    ctaKey: 'plan.starter.cta',
    priceMonthly: 0,
    highlighted: false,
    featureKeys: ['planFeature.projects', 'planFeature.coreComponents', 'planFeature.bilingual'],
  },
  {
    id: 'team',
    nameKey: 'plan.team.name',
    descKey: 'plan.team.desc',
    ctaKey: 'plan.team.cta',
    priceMonthly: 19,
    highlighted: true,
    featureKeys: [
      'planFeature.unlimitedProjects',
      'planFeature.analytics',
      'planFeature.bilingual',
      'planFeature.support',
    ],
  },
  {
    id: 'business',
    nameKey: 'plan.business.name',
    descKey: 'plan.business.desc',
    ctaKey: 'plan.business.cta',
    priceMonthly: null,
    highlighted: false,
    featureKeys: ['planFeature.sso', 'planFeature.sla', 'planFeature.selfHost', 'planFeature.support'],
  },
]

export interface Faq {
  readonly id: string
  readonly questionKey: TranslationKey
  readonly answerKey: TranslationKey
}

export const faqs: readonly Faq[] = [
  { id: 'trial', questionKey: 'faq.1.q', answerKey: 'faq.1.a' },
  { id: 'language', questionKey: 'faq.2.q', answerKey: 'faq.2.a' },
  { id: 'devices', questionKey: 'faq.3.q', answerKey: 'faq.3.a' },
]

export interface FooterLink {
  readonly labelKey: TranslationKey
  readonly href: string
  readonly external?: boolean
}

export interface FooterGroup {
  readonly titleKey: TranslationKey
  readonly links: readonly FooterLink[]
}

export const footerGroups: readonly FooterGroup[] = [
  {
    titleKey: 'footer.product',
    links: [
      { labelKey: 'nav.home', href: '/' },
      { labelKey: 'nav.pricing', href: '/pricing' },
      { labelKey: 'nav.dashboard', href: '/dashboard' },
    ],
  },
  {
    titleKey: 'footer.resources',
    links: [
      { labelKey: 'footer.docs', href: 'https://react.dev', external: true },
      { labelKey: 'footer.changelog', href: 'https://vite.dev', external: true },
      { labelKey: 'footer.status', href: 'https://tailwindcss.com', external: true },
    ],
  },
]
