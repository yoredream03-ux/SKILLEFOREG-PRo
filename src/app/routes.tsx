import {
  Bell,
  CircleHelp,
} from 'lucide-react'
import { Navigate, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { RouteErrorFallback } from '@/components/feedback/ErrorBoundary'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { BuilderPage } from '@/features/builder/BuilderPage'
import { CommunityPage } from '@/features/community/CommunityPage'
import { ProfilePage } from '@/features/community/ProfilePage'
import { CopyTextPage } from '@/features/copytext/CopyTextPage'
import { MySkillsPage } from '@/features/library/MySkillsPage'
import { MarketplacePage } from '@/features/marketplace/MarketplacePage'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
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
        element: <AnalyticsPage />,
      },
      {
        path: 'copy',
        element: <CopyTextPage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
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
          />
        ),
      },
      { path: 'dashboard', element: <Navigate to="/" replace /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
