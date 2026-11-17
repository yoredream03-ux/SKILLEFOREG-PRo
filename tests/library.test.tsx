import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test-utils'

async function renderMySkills() {
  renderApp('/my-skills')
  await screen.findByRole('heading', { level: 1, name: 'Your skills, in one place' })
}

describe('my skills', () => {
  it('shows owned and saved collections with real counts', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMySkills()

    expect(screen.getByRole('tab', { name: 'Owned (3)' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByTestId('skill-card')).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Agent Orchard' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Saved (2)' }))
    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(2))
    expect(screen.getByRole('button', { name: 'Retrieval Weaver' })).toBeInTheDocument()
  })

  it('moves a starred skill into the vault and updates the tab count', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMySkills()

    expect(screen.getByRole('tab', { name: 'Vault (0)' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Saved (2)' }))
    await user.click(screen.getByRole('button', { name: 'Add Retrieval Weaver to your vault' }))

    expect(await screen.findByText('Added “Retrieval Weaver” to your vault.')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'Vault (1)' })).toBeInTheDocument(),
    )

    await user.click(screen.getByRole('tab', { name: 'Vault (1)' }))
    await waitFor(() => expect(screen.getAllByTestId('skill-card')).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Retrieval Weaver' })).toBeInTheDocument()
  })

  it('offers an honest empty vault state with a real marketplace link', async () => {
    const user = userEvent.setup({ delay: null })
    await renderMySkills()

    await user.click(screen.getByRole('tab', { name: 'Vault (0)' }))

    expect(await screen.findByRole('heading', { name: 'Your vault is empty' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse marketplace' })).toHaveAttribute(
      'href',
      '/marketplace',
    )
  })
})
