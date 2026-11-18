import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BUILDER_KEY } from '@/features/builder/builderStore'
import { APP_DATA_KEY } from '@/store/appData'
import { renderApp } from './test-utils'

async function renderBuilder() {
  const result = renderApp('/builder')
  await screen.findByRole('heading', { level: 1, name: 'Build skills in the browser' })
  return result
}

function storedBuilderContent(): string {
  return window.localStorage.getItem(BUILDER_KEY) ?? ''
}

function storedLocalSkills(): Array<{ id: string; content: string; name: { en: string } }> {
  const raw = window.localStorage.getItem(APP_DATA_KEY)
  return raw ? (JSON.parse(raw).localSkills as Array<{ id: string; content: string; name: { en: string } }>) : []
}

describe('skill builder', () => {
  it('edits SKILL.md, previews it safely and survives a remount', async () => {
    const first = await renderBuilder()

    const editor = screen.getByLabelText('SKILL.md content')
    fireEvent.change(editor, {
      target: { value: '# Saved locally\n\n**Grounded** answers with `citations`.' },
    })

    const preview = await screen.findByTestId('markdown-view')
    expect(within(preview).getByRole('heading', { name: 'Saved locally' })).toBeInTheDocument()
    expect(within(preview).getByText('Grounded')).toBeInTheDocument()
    expect(within(preview).getByText('citations')).toBeInTheDocument()

    await waitFor(() => expect(storedBuilderContent()).toContain('Saved locally'))
    first.unmount()

    await renderBuilder()
    expect(screen.getByLabelText('SKILL.md content')).toHaveValue(
      '# Saved locally\n\n**Grounded** answers with `citations`.',
    )
  })

  it('saves the draft into the local catalog and My Skills', async () => {
    const user = userEvent.setup({ delay: null })
    const first = await renderBuilder()

    fireEvent.change(screen.getByLabelText('SKILL.md content'), {
      target: { value: '# My First Skill\n\nReady for the local catalog.' },
    })
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText(/saved to your local library/)).toBeInTheDocument()
    await waitFor(() => expect(storedLocalSkills()).toHaveLength(1))
    expect(storedLocalSkills()[0].id).toBe('local-skill-my-first-skill')
    expect(storedLocalSkills()[0].content).toContain('Ready for the local catalog.')

    first.unmount()
    renderApp('/my-skills')
    await screen.findByRole('heading', { level: 1, name: 'Your skills, in one place' })
    expect(screen.getByRole('tab', { name: 'Owned (4)' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: 'My First Skill' })).toBeInTheDocument()
  })

  it('creates a file in the active skill folder', async () => {
    const user = userEvent.setup({ delay: null })
    await renderBuilder()

    await user.click(screen.getByRole('button', { name: 'New file' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText('File name'), { target: { value: 'notes' } })
    await user.click(within(dialog).getByRole('button', { name: 'Create file' }))

    expect(await screen.findByRole('button', { name: 'notes.md' })).toHaveAttribute(
      'aria-current',
      'true',
    )
    expect(screen.getByLabelText('SKILL.md content')).toHaveValue('# notes\n\nNotes for this skill.\n')
  })

  it('rejects an invalid workspace import without changing state', async () => {
    await renderBuilder()
    await waitFor(() => expect(storedBuilderContent()).not.toBe(''))
    const before = storedBuilderContent()

    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    expect(input).not.toBeNull()
    const invalid = new File(['{"schemaVersion":99}'], 'bad.json', { type: 'application/json' })
    fireEvent.change(input!, { target: { files: [invalid] } })

    expect(await screen.findByText('That file is not a valid builder workspace.')).toBeInTheDocument()
    expect(storedBuilderContent()).toBe(before)
    expect((screen.getByLabelText('SKILL.md content') as HTMLTextAreaElement).value).toContain(
      '# My First Skill',
    )
  })
})
