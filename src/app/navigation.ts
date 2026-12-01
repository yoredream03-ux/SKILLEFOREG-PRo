import {
  BarChart3,
  Bell,
  CircleHelp,
  ClipboardCopy,
  Code2,
  LayoutDashboard,
  Library,
  Settings,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n'

export interface NavItem {
  readonly id: string
  readonly href: string
  readonly labelKey: TranslationKey
  readonly icon: LucideIcon
  /** Build phase that delivered this item. Omitted for unscheduled placeholders. */
  readonly phase?: number
  /** Optional status pill that overrides the phase number (e.g. "New"). */
  readonly badgeKey?: TranslationKey
}

export interface NavGroup {
  readonly id: 'workspace' | 'account'
  readonly labelKey: TranslationKey
  readonly items: readonly NavItem[]
}

export const navGroups: readonly NavGroup[] = [
  {
    id: 'workspace',
    labelKey: 'nav.workspace',
    items: [
      { id: 'overview', href: '/', labelKey: 'nav.overview', icon: LayoutDashboard, phase: 2 },
      { id: 'marketplace', href: '/marketplace', labelKey: 'nav.marketplace', icon: Store, phase: 3 },
      { id: 'my-skills', href: '/my-skills', labelKey: 'nav.mySkills', icon: Library, phase: 3 },
      { id: 'builder', href: '/builder', labelKey: 'nav.builder', icon: Code2, phase: 4 },
      { id: 'community', href: '/community', labelKey: 'nav.community', icon: Users, phase: 5 },
      { id: 'analytics', href: '/analytics', labelKey: 'nav.analytics', icon: BarChart3, phase: 6 },
      {
        id: 'copy-text',
        href: '/copy',
        labelKey: 'nav.copyText',
        icon: ClipboardCopy,
        badgeKey: 'nav.new',
      },
    ],
  },
  {
    id: 'account',
    labelKey: 'nav.account',
    items: [
      { id: 'settings', href: '/settings', labelKey: 'nav.settings', icon: Settings, phase: 6 },
      { id: 'profile', href: '/profile', labelKey: 'nav.profile', icon: UserRound, phase: 5 },
      { id: 'notifications', href: '/notifications', labelKey: 'nav.notifications', icon: Bell },
      { id: 'help', href: '/help', labelKey: 'nav.help', icon: CircleHelp },
    ],
  },
]

export const allNavItems: readonly NavItem[] = navGroups.flatMap((group) => group.items)

/** Resolve the navigation entry for a pathname (longest matching prefix). */
export function findNavItem(pathname: string): NavItem | undefined {
  return allNavItems.find((item) =>
    item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`),
  )
}
