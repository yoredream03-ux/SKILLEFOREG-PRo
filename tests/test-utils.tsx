import { render } from '@testing-library/react'
import { StrictMode, type ReactElement } from 'react'
import { MemoryRouter, useRoutes } from 'react-router-dom'
import { AppProviders } from '@/app/providers'
import { routes } from '@/app/routes'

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
    <AppProviders>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </AppProviders>,
  )
}

/**
 * Render the real route table at a given URL (shell + pages).
 * `strict` mirrors the production `main.tsx` wrapper, which double-invokes
 * effects in development and can expose idempotency bugs.
 */
export function renderApp(route = '/', { strict = false }: { strict?: boolean } = {}) {
  const tree = (
    <AppProviders>
      <MemoryRouter initialEntries={[route]}>
        <RouteHost />
      </MemoryRouter>
    </AppProviders>
  )
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree)
}
