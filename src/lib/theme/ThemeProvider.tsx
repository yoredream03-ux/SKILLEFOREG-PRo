import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { ThemeContext, type ResolvedTheme, type ThemePreference } from '@/lib/theme/context'
import { STORAGE_PREFIX } from '@/lib/env'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const STORAGE_KEY = `${STORAGE_PREFIX}theme`

export function ThemeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)')
  /** V5 is dark-first; the light theme remains available as an explicit choice. */
  const [theme, setTheme] = useLocalStorage<ThemePreference>(STORAGE_KEY, 'dark')

  const resolvedTheme: ResolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', resolvedTheme === 'dark')
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme])

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}
