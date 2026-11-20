import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { ThemeContext, type ResolvedTheme, type ThemePreference } from '@/lib/theme/context'
import { STORAGE_PREFIX } from '@/lib/env'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const STORAGE_KEY = `${STORAGE_PREFIX}theme`

export function ThemeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  /** V5 is dark-first; the light theme remains available as an explicit choice. */
  const [theme, setTheme] = useLocalStorage<ThemePreference>(STORAGE_KEY, 'dark')
  const previousTheme = useRef<ResolvedTheme | null>(null)

  const resolvedTheme: ResolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      root.classList.toggle('dark', resolvedTheme === 'dark')
      root.style.colorScheme = resolvedTheme
    }

    const changed = previousTheme.current !== null && previousTheme.current !== resolvedTheme
    previousTheme.current = resolvedTheme

    // Initial paint and reduced-motion changes apply instantly.
    if (!changed || prefersReducedMotion) {
      apply()
      return
    }

    // Add the transition class one frame *before* swapping tokens so the
    // browser can interpolate between the old and new colour values.
    root.classList.add('theme-transition')
    const frame = window.requestAnimationFrame(apply)
    const timer = window.setTimeout(() => root.classList.remove('theme-transition'), 360)

    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(timer)
      root.classList.remove('theme-transition')
    }
  }, [resolvedTheme, prefersReducedMotion])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}
