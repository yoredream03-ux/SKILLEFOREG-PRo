import { createContext } from 'react'
import type { Locale, TranslationKey, TranslationParams } from './index'

export interface I18nContextValue {
  readonly locale: Locale
  readonly dir: 'ltr' | 'rtl'
  readonly setLocale: (locale: Locale) => void
  readonly toggleLocale: () => void
  readonly t: (key: TranslationKey, params?: TranslationParams) => string
}

export const I18nContext = createContext<I18nContextValue | null>(null)
