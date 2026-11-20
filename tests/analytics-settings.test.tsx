import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BUILDER_KEY } from '@/features/builder/builderStore'
import { APP_DATA_KEY, createDefaultData, exportAppData } from '@/store/appData'
import { renderApp } from './test-utils'

function storedWorkspace() {
  const raw = window.localStorage.getItem(APP_DATA_KEY)
  return raw ? (JSON.parse(raw) as ReturnType<typeof createDefaultData>) : null
}

describe('analytics', () => {
  it('shows local metrics, the saved category mix and honest chart states', async () => {
    renderApp('/analytics')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Your workspace in numbers' }),
    ).toBeInTheDocument()

    expect(screen.getByText('3,420')).toBeInTheDocument()
    expect(screen.getByText('4.5')).toBeInTheDocument()
    expect(screen.getAllByText('8 reviews').length).toBeGreaterThan(0)
    expect(screen.getByText('Agents')).toBeInTheDocument()
    expect(screen.getByText('RAG & retrieval')).toBeInTheDocument()
    expect(
      screen.getByText('No local reviews yet — write one from any skill to start this chart.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Publish a skill from the Builder to see it here.'),
    ).toBeInTheDocument()
  })
})

describe('settings', () => {
  it('applies theme, language and motion preferences immediately', async () => {
    renderApp('/settings')
    await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })

    fireEvent.change(screen.getByLabelText('Theme'), { target: { value: 'light' } })
    expect(window.localStorage.getItem('skillforge:v5:theme')).toBe('"light"')
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(false))

    fireEvent.change(screen.getByLabelText('Motion'), { target: { value: 'reduce' } })
    expect(window.localStorage.getItem('skillforge:v5:motion')).toBe('"reduce"')
    expect(await screen.findByText('Reduced motion is active now.')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'ar' } })
    await waitFor(() => expect(document.documentElement.dir).toBe('rtl'))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'اجعل المساحة على مقاسك' }),
    ).toBeInTheDocument()
  })

  it('requires confirmation before resetting, then restores defaults and clears drafts', async () => {
    const user = userEvent.setup({ delay: null })
    window.localStorage.setItem(
      APP_DATA_KEY,
      JSON.stringify({
        ...createDefaultData(),
        profile: { xp: 10, reputation: 1 },
        library: { saved: [], favorites: [], progress: {} },
      }),
    )
    window.localStorage.setItem(
      BUILDER_KEY,
      JSON.stringify({ schemaVersion: 1, skills: [], activeSkillId: null }),
    )

    renderApp('/settings')
    await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })

    await user.click(screen.getByRole('button', { name: 'Reset workspace data' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: 'Reset data' }))

    await waitFor(() => {
      const stored = storedWorkspace()
      expect(stored?.profile.xp).toBe(3420)
      expect(stored?.library.saved).toHaveLength(2)
    })
    expect(window.localStorage.getItem(BUILDER_KEY)).toBeNull()
    expect(await screen.findByText('Workspace reset to the shipped defaults.')).toBeInTheDocument()
    expect(dialog).not.toBeInTheDocument()
  })

  it('imports a valid export and rejects a corrupt file without changing state', async () => {
    const imported = {
      ...createDefaultData(),
      profile: { xp: 4321, reputation: 55 },
      library: { saved: [], favorites: [], progress: {} },
    }

    renderApp('/settings')
    await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })

    const input = screen.getByLabelText('Choose a workspace JSON file')
    const validFile = new File([exportAppData(imported)], 'workspace.json', {
      type: 'application/json',
    })
    fireEvent.change(input, { target: { files: [validFile] } })

    expect(
      await screen.findByText('Workspace imported: 0 saved skills, 0 reviews.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(storedWorkspace()?.profile.xp).toBe(4321))

    const before = window.localStorage.getItem(APP_DATA_KEY)
    const corruptFile = new File(['{broken'], 'broken.json', { type: 'application/json' })
    fireEvent.change(input, { target: { files: [corruptFile] } })

    expect(await screen.findByText('The file is not valid JSON.')).toBeInTheDocument()
    expect(window.localStorage.getItem(APP_DATA_KEY)).toBe(before)
    expect(storedWorkspace()?.profile.xp).toBe(4321)
  })
})
