import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { APP_DATA_KEY } from '@/store/appData'
import { renderApp } from './test-utils'

async function renderMarketplace() {
  const result = renderApp('/marketplace')
  await screen.findByRole('heading', { level: 1, name: 'Discover your next skill' })
  return result
}

function favoriteIds(): string[] {
  const raw = window.localStorage.getItem(APP_DATA_KEY)
  return raw ? (JSON.parse(raw).library.favorites as string[]) : []
}

describe('marketplace', () => {
  it('renders the full 24-skill catalog with counts and collections', async () => {
    await renderMarketplace()

    expect(screen.getAllByTestId('skill-card')).toHaveLength(24)
    expect(screen.getAllByText('24 skills').length).toBeGreaterThan(0)
    expect(screen.getByRole('tab', { name: 'Featured' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Trending' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'My Vault' })).toBeInTheDocument()
  })

  it('debounces search, filters results and restores them when cleared', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMarketplace()

    await user.type(screen.getByLabelText('Search skills'), 'voice persona')

    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Voice Persona Designer' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear search' }))

    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(24))
  })

  it('combines a category with a minimum rating', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMarketplace()

    await user.click(screen.getByRole('button', { name: 'Voice' }))
    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(2))

    await user.selectOptions(screen.getByLabelText('Minimum rating'), '4.5')
    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Voice Persona Designer' })).toBeInTheDocument()
  })

  it('sorts by rating and recency', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMarketplace()

    await user.selectOptions(screen.getByLabelText('Sort by'), 'rating')
    let cards = screen.getAllByTestId('skill-card')
    expect(within(cards[0]).getByRole('button', { name: 'Agent Orchard' })).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Sort by'), 'newest')
    cards = screen.getAllByTestId('skill-card')
    expect(within(cards[0]).getByRole('button', { name: 'Scene Blockout Planner' })).toBeInTheDocument()
  })

  it('adds a skill to the vault and keeps it after a remount', async () => {
    const user = userEvent.setup({ delay: null })
    const first = await renderMarketplace()

    await user.click(screen.getByRole('button', { name: 'Add Prompt Architect to your vault' }))

    expect(await screen.findByText('Added “Prompt Architect” to your vault.')).toBeInTheDocument()
    await waitFor(() => expect(favoriteIds()).toContain('skill-prompt-architect'))

    first.unmount()

    await renderMarketplace()
    await user.click(screen.getByRole('tab', { name: 'My Vault' }))

    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Prompt Architect' })).toBeInTheDocument()
  })

  it('shows the vault empty state and previews SKILL.md in the detail modal', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMarketplace()

    await user.click(screen.getByRole('tab', { name: 'My Vault' }))
    expect(await screen.findByRole('heading', { name: 'Your vault is empty' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Browse all skills' }))
    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(24))

    await user.click(screen.getByRole('button', { name: 'Prompt Architect' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('SKILL.md preview')).toBeInTheDocument()
    expect(within(dialog).getByText(/Clarify → constrain → draft → score/)).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
