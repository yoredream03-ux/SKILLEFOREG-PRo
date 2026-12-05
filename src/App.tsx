import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { routes } from '@/app/routes'

// Vite injects the configured `base` (e.g. `/SKILLEFOREG-PRO/` on GitHub Pages).
// React Router needs it as the basename so deep links resolve without the prefix.
const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })

export function App() {
  return <RouterProvider router={router} />
}
