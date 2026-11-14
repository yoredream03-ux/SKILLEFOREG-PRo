import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { Logo } from '@/components/layout/Logo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { ButtonLink } from '@/components/ui/Button'
import { useI18n } from '@/hooks/useI18n'
import { navItems } from '@/lib/content'
import { cn } from '@/lib/utils'

const linkBase =
  'rounded-full px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export function Navbar() {
  const { t } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  return (
    <header className="sticky top-0 z-50 border-b border-border-subtle bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-2">
        <Logo onClick={() => setIsOpen(false)} />

        <nav aria-label={t('nav.primaryLabel')} className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === '/'}
              className={({ isActive }) =>
                cn(linkBase, isActive ? 'bg-surface-muted text-foreground' : 'text-muted hover:text-foreground')
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <ButtonLink to="/dashboard" size="sm" className="hidden sm:inline-flex">
            {t('nav.getStarted')}
          </ButtonLink>
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-nav"
            aria-label={isOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            className="grid size-10 place-items-center rounded-full border border-border-subtle bg-surface text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
          >
            {isOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isOpen ? (
        <div id="mobile-nav" className="border-t border-border-subtle bg-surface md:hidden">
          <nav aria-label={t('nav.primaryLabel')} className="container-page flex flex-col gap-1 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                    isActive ? 'bg-surface-muted text-foreground' : 'text-muted hover:text-foreground',
                  )
                }
              >
                {t(item.labelKey)}
              </NavLink>
            ))}
            <ButtonLink to="/dashboard" size="md" className="mt-2">
              {t('nav.getStarted')}
            </ButtonLink>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
