import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { routes } from '@/app/routes'
import { I18nProvider } from '@/lib/i18n/I18nProvider'
import { ThemeProvider } from '@/lib/theme/ThemeProvider'

function Providers({ children }: { children: ReactElement }) {
  return (
    <ThemeProvider>
      <I18nProvider>{children}</I18nProvider>
    </ThemeProvider>
  )
}

/**
 * Renders the real route table with `useRoutes` instead of a data router.
 * Data routers build `Request` objects that clash with jsdom's AbortSignal
 * under Node 24; behaviour relevant to these tests (outlet, links, aria-current)
 * is identical.
 */
function RouteHost() {
  return useRoutes(routes)
}

/** Render a component inside the app's global providers and a memory router. */
export function renderWithProviders(ui: ReactElement, { route = '/' }: { route?: string } = {}) {
  return render(
    <Providers>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Providers>,
  )
}

/** Render the real route table at a given URL (shell + pages). */
export function renderApp(route = '/') {
  return render(
    <Providers>
      <MemoryRouter initialEntries={[route]}>
        <RouteHost />
      </MemoryRouter>
    </Providers>,
  )
}
