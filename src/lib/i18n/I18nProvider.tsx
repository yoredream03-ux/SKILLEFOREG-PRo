import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { I18nContext } from './context'
import {
  detectLocale,
  isLocale,
  LOCALES,
  translate,
  type Locale,
  type TranslationKey,
  type TranslationParams,
} from './index'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { STORAGE_PREFIX } from '@/lib/env'

const STORAGE_KEY = `${STORAGE_PREFIX}locale`

export function I18nProvider({ children }: { children: ReactNode }) {
  const detected = useMemo(() => detectLocale(navigator.language), [])
  const [storedLocale, setStoredLocale] = useLocalStorage<string>(STORAGE_KEY, detected)
  const locale: Locale = isLocale(storedLocale) ? storedLocale : detected
  const meta = LOCALES[locale]

  useEffect(() => {
    const root = document.documentElement
    root.lang = meta.htmlLang
    root.dir = meta.dir
  }, [meta])

  const setLocale = useCallback(
    (next: Locale) => {
      setStoredLocale(next)
    },
    [setStoredLocale],
  )

  const toggleLocale = useCallback(() => {
    setStoredLocale(locale === 'ar' ? 'en' : 'ar')
  }, [locale, setStoredLocale])

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) => translate(locale, key, params),
    [locale],
  )

  const value = useMemo(
    () => ({ locale, dir: meta.dir, setLocale, toggleLocale, t }),
    [locale, meta.dir, setLocale, toggleLocale, t],
  )

  return <I18nContext value={value}>{children}</I18nContext>
}
