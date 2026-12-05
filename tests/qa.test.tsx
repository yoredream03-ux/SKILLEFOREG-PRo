import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test-utils'

/** Every user-facing route, including the two honest placeholders. */
const ROUTES = [
  { path: '/', heading: 'Welcome back, Hakim' },
  { path: '/marketplace', heading: 'Discover your next skill' },
  { path: '/my-skills', heading: 'Your skills, in one place' },
  { path: '/builder', heading: 'Build skills in the browser' },
  { path: '/community', heading: 'Meet the builders behind the skills' },
  { path: '/community/layla', heading: 'Layla' },
  { path: '/community/this-profile-does-not-exist', heading: 'Profile not found' },
  { path: '/profile', heading: 'Hakim' },
  { path: '/analytics', heading: 'Your workspace in numbers' },
  { path: '/copy', heading: 'Copy text' },
  { path: '/settings', heading: 'Make the workspace yours' },
  { path: '/notifications', heading: 'Notifications' },
  { path: '/help', heading: 'Help Center' },
  { path: '/this-route-does-not-exist', heading: 'This page went missing' },
] as const

function accessibleName(element: Element): string {
  const labelledBy = element.getAttribute('aria-labelledby')
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  const label = element.getAttribute('aria-label')
  if (label) return label.replace(/\s+/g, ' ').trim()

  return (element.textContent ?? '').replace(/\s+/g, ' ').trim()
}

describe.each(ROUTES)('route $path', ({ path, heading }) => {
  it('has one h1 and only named interactive controls', async () => {
    const { container } = renderApp(path)

    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(container.querySelectorAll('h1')).toHaveLength(1)

    const controls = Array.from(container.querySelectorAll('button, a[href]'))
    expect(controls.length).toBeGreaterThan(0)

    const unnamed = controls
      .filter((control) => accessibleName(control) === '')
      .map((control) => control.outerHTML.slice(0, 120))

    expect(unnamed).toEqual([])
  })
})

describe.each(ROUTES)('arabic route $path', ({ path }) => {
  it('renders RTL with one h1 and only named controls', async () => {
    window.localStorage.setItem('skillforge:v5:locale', JSON.stringify('ar'))
    const { container } = renderApp(path)

    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    await waitFor(() => expect(document.documentElement).toHaveAttribute('dir', 'rtl'))
    expect(document.documentElement).toHaveAttribute('lang', 'ar')
    expect(container.querySelectorAll('h1')).toHaveLength(1)

    const controls = Array.from(container.querySelectorAll('button, a[href]'))
    const unnamed = controls
      .filter((control) => accessibleName(control) === '')
      .map((control) => control.outerHTML.slice(0, 120))
    expect(unnamed).toEqual([])
  })
})

describe('keyboard paths', () => {
  it('traps Tab inside a modal and restores focus to the opener on Escape', async () => {
    const user = userEvent.setup({ delay: null })
    renderApp('/marketplace')

    const opener = await screen.findByRole('button', { name: 'Prompt Architect' })
    await user.click(opener)
    const dialog = await screen.findByRole('dialog')

    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
    // The invisible backdrop button (tabIndex=-1) must never receive focus.
    expect(document.activeElement).not.toHaveAttribute('tabindex', '-1')

    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    )
    expect(focusables.length).toBeGreaterThan(1)

    focusables[focusables.length - 1].focus()
    await user.tab()
    expect(focusables[0]).toHaveFocus()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(opener).toHaveFocus())
  })

  it('keeps theme, language and library changes after a full remount', async () => {
    const user = userEvent.setup({ delay: null })
    const first = renderApp('/settings')
    await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })

    await user.click(screen.getByRole('button', { name: 'Theme: Light' }))
    await user.click(screen.getByRole('button', { name: 'Switch to العربية' }))
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    first.unmount()

    renderApp('/')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'مرحباً بعودتك، Hakim' }),
    ).toBeInTheDocument()
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement).not.toHaveClass('dark')

    await user.click(screen.getByRole('button', { name: 'أضف برج مراقبة MLOps إلى المكتبة' }))
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'أزل برج مراقبة MLOps من المكتبة' }),
      ).toHaveAttribute('aria-pressed', 'true'),
    )
  })
})

describe('honest placeholders', () => {
  it('labels Notifications and Help as roadmap slots without fake actions', async () => {
    const notifications = renderApp('/notifications')
    await screen.findByRole('heading', { level: 1, name: 'Notifications' })
    expect(screen.getByText('Roadmap · Planned')).toBeInTheDocument()
    expect(screen.getByText(/intentional placeholder outside the eight delivery phases/i)).toBeInTheDocument()

    const main = within(screen.getByRole('main'))
    expect(main.queryAllByRole('button')).toHaveLength(0)
    notifications.unmount()

    renderApp('/help')
    expect(await screen.findByRole('heading', { level: 1, name: 'Help Center' })).toBeInTheDocument()
    expect(screen.getByText('Roadmap · Planned')).toBeInTheDocument()
  })
})

describe('404 SEO', () => {
  it('marks unknown routes noindex and removes the canonical link', async () => {
    renderApp('/this-route-does-not-exist')
    await screen.findByRole('heading', { level: 1, name: 'This page went missing' })

    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, follow',
    )
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
  })

  it('keeps normal routes indexable with a canonical URL', async () => {
    renderApp('/')
    await screen.findByRole('heading', { level: 1, name: 'Welcome back, Hakim' })

    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'index, follow',
    )
    expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull()
  })

  it('marks a missing community profile noindex', async () => {
    renderApp('/community/this-profile-does-not-exist')
    await screen.findByRole('heading', { level: 1, name: 'Profile not found' })

    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, follow',
    )
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull()
  })
})
