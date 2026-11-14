import {
  BarChart3,
  Bell,
  CircleHelp,
  Code2,
  LayoutDashboard,
  Library,
  Settings,
  Store,
  UserRound,
  Users,
} from 'lucide-react'
import { Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { RouteErrorFallback } from '@/components/feedback/ErrorBoundary'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'

/** Route table shared by the browser router and the tests. */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        element: (
          <PlaceholderPage
            titleKey="nav.overview"
            bodyKey="section.overview.body"
            icon={LayoutDashboard}
            phase={2}
          />
        ),
      },
      {
        path: 'marketplace',
        element: (
          <PlaceholderPage
            titleKey="nav.marketplace"
            bodyKey="section.marketplace.body"
            icon={Store}
            phase={3}
          />
        ),
      },
      {
        path: 'my-skills',
        element: (
          <PlaceholderPage
            titleKey="nav.mySkills"
            bodyKey="section.mySkills.body"
            icon={Library}
            phase={3}
          />
        ),
      },
      {
        path: 'builder',
        element: (
          <PlaceholderPage
            titleKey="nav.builder"
            bodyKey="section.builder.body"
            icon={Code2}
            phase={4}
          />
        ),
      },
      {
        path: 'community',
        element: (
          <PlaceholderPage
            titleKey="nav.community"
            bodyKey="section.community.body"
            icon={Users}
            phase={5}
          />
        ),
      },
      {
        path: 'analytics',
        element: (
          <PlaceholderPage
            titleKey="nav.analytics"
            bodyKey="section.analytics.body"
            icon={BarChart3}
            phase={6}
          />
        ),
      },
      {
        path: 'settings',
        element: (
          <PlaceholderPage
            titleKey="nav.settings"
            bodyKey="section.settings.body"
            icon={Settings}
            phase={6}
          />
        ),
      },
      {
        path: 'profile',
        element: (
          <PlaceholderPage
            titleKey="nav.profile"
            bodyKey="section.profile.body"
            icon={UserRound}
            phase={5}
          />
        ),
      },
      {
        path: 'notifications',
        element: (
          <PlaceholderPage
            titleKey="nav.notifications"
            bodyKey="section.notifications.body"
            icon={Bell}
            phase={5}
          />
        ),
      },
      {
        path: 'help',
        element: (
          <PlaceholderPage
            titleKey="nav.help"
            bodyKey="section.help.body"
            icon={CircleHelp}
            phase={7}
          />
        ),
      },
      { path: 'dashboard', element: <Navigate to="/" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
