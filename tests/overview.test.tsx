import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { APP_DATA_KEY } from '@/store/appData'
import { renderApp } from './test-utils'

async function renderOverview() {
  renderApp('/')
  await screen.findByRole('heading', { level: 1, name: 'Welcome back, Hakim' })
}

function savedIds(): string[] {
  const raw = window.localStorage.getItem(APP_DATA_KEY)
  return raw ? (JSON.parse(raw).library.saved as string[]) : []
}

describe('overview dashboard', () => {
  it('renders the rank card, leaderboard and eight featured skills', async () => {
    await renderOverview()

    const rankCard = screen.getByTestId('rank-card')
    expect(within(rankCard).getByRole('heading', { name: 'Your rank' })).toBeInTheDocument()
    expect(within(rankCard).getByText('Gold')).toBeInTheDocument()
    await waitFor(() => expect(within(rankCard).getByText('3,420')).toBeInTheDocument())

    expect(screen.getAllByTestId('skill-card')).toHaveLength(8)
    expect(screen.getByRole('heading', { name: 'Leaderboard' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Featured skills' })).toBeInTheDocument()
  })

  it('opens a skill detail modal and closes it with Escape', async () => {
    const user = userEvent.setup({ delay: null })
    await renderOverview()

    await user.click(screen.getByRole('button', { name: 'Prompt Architect' }))

    const dialog = await screen.findByRole('dialog')
    expect(
      within(dialog).getByRole('heading', { level: 2, name: 'Prompt Architect' }),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('About this skill')).toBeInTheDocument()
    expect(within(dialog).getByText('Prompt engineering')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('adds a skill to the library and persists it locally', async () => {
    const user = userEvent.setup({ delay: null })
    await renderOverview()

    await user.click(screen.getByRole('button', { name: 'Add Prompt Architect to library' }))

    expect(await screen.findByText('Saved “Prompt Architect” to your library.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove Prompt Architect from library' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    await waitFor(() => expect(savedIds()).toContain('skill-prompt-architect'))
  })

  it('edits an owned skill and keeps the change after closing the modal', async () => {
    const user = userEvent.setup({ delay: null })
    await renderOverview()

    await user.click(screen.getByRole('button', { name: 'Agent Orchard' }))
    await user.click(await screen.findByRole('button', { name: 'Edit' }))

    const dialog = await screen.findByRole('dialog', { name: 'Edit skill' })
    const nameInput = within(dialog).getByLabelText('Skill name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Agent Orchard Pro')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('button', { name: 'Agent Orchard Pro' })).toBeInTheDocument()

    await waitFor(() => {
      const raw = window.localStorage.getItem(APP_DATA_KEY)
      expect(raw).toBeTruthy()
      const data = JSON.parse(raw as string)
      expect(data.overrides['skill-agent-orchard'].patch.name.en).toBe('Agent Orchard Pro')
    })
  })

  it('deletes an owned skill after confirmation and can undo it', async () => {
    const user = userEvent.setup({ delay: null })
    await renderOverview()

    await user.click(screen.getByRole('button', { name: 'Actions for MLOps Watchtower' }))
    await user.click(await screen.findByRole('button', { name: 'Delete' }))

    const confirm = await screen.findByRole('dialog', { name: 'Delete this skill?' })
    expect(within(confirm).getByText(/MLOps Watchtower/)).toBeInTheDocument()
    await user.click(within(confirm).getByRole('button', { name: 'Delete skill' }))

    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(7))
    expect(await screen.findByText('Deleted “MLOps Watchtower”.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Undo' }))

    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(8))
    expect(await screen.findByRole('button', { name: 'MLOps Watchtower' })).toBeInTheDocument()
  })

  it('switches the dashboard copy and direction to Arabic', async () => {
    const user = userEvent.setup({ delay: null })
    await renderOverview()

    await user.click(screen.getByRole('button', { name: 'Switch to العربية' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'مرحباً بعودتك، Hakim' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'مهارات مميزة' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'مهندس الأوامر' })).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('dir', 'rtl')
  })
})
