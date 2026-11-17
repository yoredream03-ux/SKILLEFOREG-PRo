import type { ReactNode } from 'react'
import { ToastProvider } from '@/components/ui/Toast'
import { I18nProvider } from '@/lib/i18n/I18nProvider'
import { ThemeProvider } from '@/lib/theme/ThemeProvider'
import { AppDataProvider } from '@/store/AppDataProvider'

/** Global providers shared by the browser entry point and the test renderer. */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AppDataProvider>
          <ToastProvider>{children}</ToastProvider>
        </AppDataProvider>
      </I18nProvider>
    </ThemeProvider>
  )
}
