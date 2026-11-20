import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { APP_DATA_KEY } from '@/store/appData'
import { renderApp } from './test-utils'

async function renderCommunity() {
  renderApp('/community')
  await screen.findByRole('heading', {
    level: 1,
    name: 'Meet the builders behind the skills',
  })
}

async function openPromptArchitect() {
  const result = renderApp('/marketplace')
  await screen.findByRole('heading', { level: 1, name: 'Discover your next skill' })
  const user = userEvent.setup({ delay: null })
  await user.click(screen.getByRole('button', { name: 'Prompt Architect' }))
  const dialog = await screen.findByRole('dialog')
  return { result, dialog }
}

function storedReviews(): Array<{ id: string; rating: number; body: { en: string } }> {
  const raw = window.localStorage.getItem(APP_DATA_KEY)
  return raw ? (JSON.parse(raw).reviews as Array<{ id: string; rating: number; body: { en: string } }>) : []
}

describe('community', () => {
  it('shows six creator profiles and a leaderboard ordered by XP', async () => {
    const user = userEvent.setup({ delay: null })
    await renderCommunity()

    expect(screen.getAllByTestId('profile-card')).toHaveLength(6)

    await user.click(screen.getByRole('tab', { name: 'Leaderboard' }))
    expect(await screen.findByRole('heading', { name: 'XP leaderboard' })).toBeInTheDocument()

    const panel = screen.getByRole('tabpanel')
    const rows = within(panel).getAllByRole('link')
    expect(rows[0]).toHaveTextContent('Layla')
    expect(rows[1]).toHaveTextContent('Omar')
    expect(within(panel).getAllByText('You').length).toBeGreaterThan(0)
  })

  it('rejects an empty review, then saves and restores a valid one', async () => {
    const user = userEvent.setup({ delay: null })
    const { result, dialog } = await openPromptArchitect()

    await user.click(within(dialog).getByRole('button', { name: 'Submit review' }))

    expect(within(dialog).getByText('Choose a star rating.')).toBeInTheDocument()
    expect(within(dialog).getByText('Write at least 4 characters.')).toBeInTheDocument()
    await waitFor(() => expect(storedReviews()).toHaveLength(0))

    await user.click(within(dialog).getByRole('radio', { name: 'Skill rating 5' }))
    fireEvent.change(within(dialog).getByLabelText('Your review'), {
      target: { value: 'A local-first review body.' },
    })
    await user.click(within(dialog).getByRole('button', { name: 'Submit review' }))

    expect(await screen.findByText('Review saved to this workspace.')).toBeInTheDocument()
    await waitFor(() => expect(storedReviews()).toHaveLength(1))
    const items = await screen.findAllByTestId('review-item')
    expect(items.some((item) => item.textContent?.includes('A local-first review body.'))).toBe(
      true,
    )
    const currentDialog = screen.getByRole('dialog')
    expect(within(currentDialog).getByText('4.7')).toBeInTheDocument()
    expect(within(currentDialog).getByText('3 workspace reviews')).toBeInTheDocument()
    expect(storedReviews()[0].rating).toBe(5)

    await user.keyboard('{Escape}')
    result.unmount()

    await openPromptArchitect()
    const restored = await screen.findAllByTestId('review-item')
    expect(restored.some((item) => item.textContent?.includes('A local-first review body.'))).toBe(
      true,
    )
    expect(screen.getByText('3 workspace reviews')).toBeInTheDocument()
  })

  it('builds a demo creator profile from authored skills, badges and reviews', async () => {
    renderApp('/community/layla')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Layla' }),
    ).toBeInTheDocument()

    expect(screen.getAllByTestId('skill-card').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Top Creator').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Diamond Elite').length).toBeGreaterThan(0)
  })

  it('renders the live local profile and activity achievement progress', async () => {
    const user = userEvent.setup({ delay: null })
    const first = renderApp('/profile')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hakim' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open Builder' })).toHaveAttribute('href', '/builder')

    first.unmount()
    await renderCommunity()
    await user.click(screen.getByRole('tab', { name: 'Achievements' }))

    expect(await screen.findByText('Your local progress')).toBeInTheDocument()
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
    expect(screen.getByText('Vault Keeper')).toBeInTheDocument()
    expect(screen.getAllByText('0 / 1').length).toBeGreaterThan(0)
  })

  it('shows an honest not-found state for an unknown creator', async () => {
    renderApp('/community/ghost')
    expect(
      await screen.findByRole('heading', { name: 'Profile not found' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Back to community' })[0]).toHaveAttribute(
      'href',
      '/community',
    )
  })
})
