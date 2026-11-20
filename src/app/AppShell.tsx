import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/app/Sidebar'
import { Topbar } from '@/app/Topbar'
import { PointerGlow } from '@/components/motion/PointerGlow'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useI18n } from '@/hooks/useI18n'
import { STORAGE_PREFIX } from '@/lib/env'
import { cn } from '@/lib/utils'

const COLLAPSE_KEY = `${STORAGE_PREFIX}sidebar-collapsed`

export function AppShell() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useLocalStorage<boolean>(COLLAPSE_KEY, false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Scroll lock, Escape handling and initial focus for the mobile drawer.
  useEffect(() => {
    if (!mobileOpen) return

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMobileOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)
    const frame = window.requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    })

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      window.cancelAnimationFrame(frame)
      previouslyFocused?.focus()
    }
  }, [mobileOpen])

  return (
    <div className="relative min-h-dvh">
      <div className="ambient-canvas pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />
      <div className="grid-lines pointer-events-none fixed inset-0 -z-10 opacity-40" aria-hidden="true" />
      <PointerGlow />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        {t('common.skipToContent')}
      </a>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
      />

      <div
        className={cn(
          'flex min-h-dvh flex-col transition-[padding] duration-300',
          collapsed ? 'lg:ps-20' : 'lg:ps-72',
        )}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} />

        <main id="main-content" className="flex-1">
          <Outlet />
        </main>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t('nav.closeMenu')}
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 animate-fade-in bg-background/70 backdrop-blur-none sm:backdrop-blur-sm"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.sidebarLabel')}
            className="drawer-panel absolute inset-y-0 start-0 w-72 shadow-card-hover"
          >
            <Sidebar
              mobile
              onClose={() => setMobileOpen(false)}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
