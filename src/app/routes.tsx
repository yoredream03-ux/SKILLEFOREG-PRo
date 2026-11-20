import {
  BarChart3,
  Bell,
  CircleHelp,
  Settings,
} from 'lucide-react'
import { Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { RouteErrorFallback } from '@/components/feedback/ErrorBoundary'
import { BuilderPage } from '@/features/builder/BuilderPage'
import { CommunityPage } from '@/features/community/CommunityPage'
import { ProfilePage } from '@/features/community/ProfilePage'
import { MySkillsPage } from '@/features/library/MySkillsPage'
import { MarketplacePage } from '@/features/marketplace/MarketplacePage'
import { OverviewPage } from '@/features/overview/OverviewPage'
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
        element: <OverviewPage />,
      },
      {
        path: 'marketplace',
        element: <MarketplacePage />,
      },
      {
        path: 'my-skills',
        element: <MySkillsPage />,
      },
      {
        path: 'builder',
        element: <BuilderPage />,
      },
      {
        path: 'community',
        element: <CommunityPage />,
      },
      {
        path: 'community/:profileId',
        element: <ProfilePage />,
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
        element: <ProfilePage />,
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
