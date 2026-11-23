import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test-utils'

const COLLAPSE_KEY = 'skillforge:v5:sidebar-collapsed'
const THEME_KEY = 'skillforge:v5:theme'

describe('application shell', () => {
  it('defaults to the dark theme', async () => {
    renderApp('/')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Welcome back, Hakim' }),
    ).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
  })

  it('toggles to the light theme and persists the JSON preference', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    await user.click(await screen.findByRole('button', { name: 'Theme: Light' }))

    await waitFor(() => {
      expect(document.documentElement).not.toHaveClass('dark')
    })
    expect(JSON.parse(window.localStorage.getItem(THEME_KEY) ?? 'null')).toBe('light')
  })

  it('renders the sidebar, topbar and overview dashboard', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome back, Hakim' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Primary sidebar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
  })

  it('navigates between sections and marks the active link', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    const marketplaceLink = screen.getByRole('link', { name: 'AI Marketplace' })
    await user.click(marketplaceLink)

    expect(await screen.findByRole('heading', { level: 1, name: 'Discover your next skill' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'AI Marketplace' })).toHaveAttribute('aria-current', 'page')
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
  })

  it('collapses the sidebar and persists the preference', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    await user.click(await screen.findByRole('button', { name: 'Collapse sidebar' }))

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(COLLAPSE_KEY) ?? 'false')).toBe(true)
    })
  })

  it('opens and closes the mobile navigation drawer with Escape', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    const dialog = screen.getByRole('dialog', { name: 'Primary sidebar' })
    expect(dialog).toHaveClass('drawer-panel')
    expect(within(dialog).getByRole('link', { name: 'My Skills' })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Primary sidebar' })).not.toBeInTheDocument()
    })
  })

  it('closes the mobile drawer on navigation and focuses the new page landmark', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    const dialog = screen.getByRole('dialog', { name: 'Primary sidebar' })
    await user.click(within(dialog).getByRole('link', { name: 'My Skills' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your skills, in one place' }),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Primary sidebar' })).not.toBeInTheDocument(),
    )
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus())
  })

  it('traps Tab inside the mobile drawer and skips the backdrop', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    const opener = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(opener)
    const dialog = screen.getByRole('dialog', { name: 'Primary sidebar' })
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))

    const closeControls = screen.getAllByRole('button', { name: 'Close navigation menu' })
    expect(closeControls).toHaveLength(2)
    expect(closeControls.find((control) => !dialog.contains(control))).toHaveAttribute(
      'tabindex',
      '-1',
    )

    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"])',
      ),
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]

    last.focus()
    await user.tab()
    expect(first).toHaveFocus()

    await user.tab({ shift: true })
    expect(last).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(opener).toHaveFocus())
  })

  it('exposes a skip link that targets a programmatically focusable main landmark', async () => {
    renderApp('/')

    expect(
      await screen.findByRole('link', { name: 'Skip to main content' }),
    ).toHaveAttribute('href', '#main-content')
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1')
  })

  it('closes the account menu with Escape and restores focus to its trigger', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    const trigger = screen.getByRole('button', { name: 'Account menu' })
    await user.click(trigger)
    const panelId = trigger.getAttribute('aria-controls')
    expect(panelId).not.toBeNull()
    const panel = document.getElementById(panelId ?? '')
    expect(panel).not.toBeNull()

    within(panel as HTMLElement).getByRole('link', { name: 'Profile' }).focus()
    await user.keyboard('{Escape}')

    await waitFor(() => expect(document.getElementById(panelId ?? '')).toBeNull())
    expect(trigger).toHaveFocus()
  })

  it('strengthens the sticky header only after the page scrolls', async () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 240 })
    const { container } = renderApp('/')

    const header = container.querySelector('.topbar')
    expect(header).not.toBeNull()
    await waitFor(() => expect(header).toHaveAttribute('data-scrolled', 'true'))

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
    fireEvent.scroll(window)
    await waitFor(() => expect(header).toHaveAttribute('data-scrolled', 'false'))
  })

  it('honours the reduced-motion environment and skips the pointer glow', async () => {
    renderApp('/')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Welcome back, Hakim' }),
    ).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('data-reduce-motion', 'true')
    expect(document.querySelector('.pointer-glow')).toBeNull()
  })

  it('switches to Arabic and mirrors the layout to RTL', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/')

    await user.click(screen.getByRole('button', { name: /Switch to العربية/i }))

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('dir', 'rtl')
    })
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
    expect(screen.getByRole('link', { name: 'نظرة عامة' })).toBeInTheDocument()
  })
})
