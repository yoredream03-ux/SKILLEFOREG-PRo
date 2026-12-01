import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  BUILDER_BACKUP_PREFIX,
  BUILDER_KEY,
  createDefaultWorkspace,
  createSkill,
} from '@/features/builder/builderStore'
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

function seedDraftBackup(name: string, timestamp: number, suffix: string): string {
  const key = `${BUILDER_BACKUP_PREFIX}${timestamp}-${suffix}`
  const workspace = createSkill(createDefaultWorkspace(), name)
  window.localStorage.setItem(key, JSON.stringify(workspace))
  return key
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

  it('previews a valid workspace import and cancels without replacing drafts', async () => {
    const user = userEvent.setup({ delay: null })
    await renderBuilder()
    await waitFor(() => expect(storedBuilderContent()).not.toBe(''))

    const current = JSON.parse(storedBuilderContent()) as {
      schemaVersion: number
      skills: unknown[]
      activeSkillId: string | null
    }
    const before = storedBuilderContent()
    const empty = { ...current, skills: [], activeSkillId: null }
    const input = document.querySelector<HTMLInputElement>('input[type="file"]')
    expect(input).not.toBeNull()

    fireEvent.change(input!, {
      target: {
        files: [
          new File([JSON.stringify(empty)], 'workspace.json', {
            type: 'application/json',
          }),
        ],
      },
    })

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Replace the Builder workspace?')
    expect(dialog).toHaveTextContent('Incoming: 0 skills, 0 files.')
    expect(storedBuilderContent()).toBe(before)

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(storedBuilderContent()).toBe(before)
    expect(
      (screen.getByLabelText('SKILL.md content') as HTMLTextAreaElement).value,
    ).toContain('# My First Skill')
  })

  it('shows an autosave failure and lets the user retry', async () => {
    const user = userEvent.setup({ delay: null })
    const setItem = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      })

    await renderBuilder()
    expect(await screen.findByText('Autosave failed')).toBeInTheDocument()
    // Both the Builder banner and the global storage banner explain the failure.
    expect(screen.getAllByText(/only in this tab/).length).toBeGreaterThan(0)

    setItem.mockRestore()
    await user.click(screen.getByRole('button', { name: 'Retry autosave' }))

    expect(await screen.findByText('Draft saved locally.')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByText('Autosave failed')).not.toBeInTheDocument(),
    )
  })

  it('restores a draft backup after confirmation', async () => {
    const user = userEvent.setup({ delay: null })
    seedDraftBackup('Older Draft', 1_000, 'older')
    seedDraftBackup('Newer Draft', 2_000, 'newer')
    await renderBuilder()

    expect(await screen.findByText('Draft backups')).toBeInTheDocument()
    // Newest first: the first Restore button belongs to the newest snapshot.
    await user.click(screen.getAllByRole('button', { name: 'Restore' })[0])

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Restore these drafts?')
    await user.click(within(dialog).getByRole('button', { name: 'Restore drafts' }))

    expect(await screen.findByText('Drafts restored — 2 skills.')).toBeInTheDocument()
    await waitFor(() => expect(storedBuilderContent()).toContain('Newer Draft'))
  })

  it('deletes one draft backup and then all remaining backups', async () => {
    const user = userEvent.setup({ delay: null })
    const older = seedDraftBackup('Older Draft', 1_000, 'older')
    const newer = seedDraftBackup('Newer Draft', 2_000, 'newer')
    await renderBuilder()

    expect(await screen.findByText('Draft backups')).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    let dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Delete this draft backup?')
    await user.click(within(dialog).getByRole('button', { name: 'Delete backup' }))
    await waitFor(() => expect(window.localStorage.getItem(newer)).toBeNull())
    expect(window.localStorage.getItem(older)).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Delete all backups' }))
    dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Delete all draft backups?')
    await user.click(within(dialog).getByRole('button', { name: 'Delete all' }))
    await waitFor(() => expect(window.localStorage.getItem(older)).toBeNull())
    expect(await screen.findByText('All draft backups deleted.')).toBeInTheDocument()
  })

  it('keeps a draft backup when its delete confirmation is cancelled', async () => {
    const user = userEvent.setup({ delay: null })
    const key = seedDraftBackup('Keep Draft', 3_000, 'keep')
    await renderBuilder()

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(window.localStorage.getItem(key)).not.toBeNull()
    expect(screen.queryByText('Draft backup deleted.')).not.toBeInTheDocument()
  })

  it('rejects a corrupt draft backup without changing the workspace', async () => {
    const user = userEvent.setup({ delay: null })
    const key = `${BUILDER_BACKUP_PREFIX}${Date.now()}-broken`
    window.localStorage.setItem(key, '{broken')
    await renderBuilder()

    const before = storedBuilderContent()
    await user.click(screen.getByRole('button', { name: 'Restore' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Restore drafts' }))

    expect(
      await screen.findByText('That draft backup is corrupt and was not restored.'),
    ).toBeInTheDocument()
    expect(storedBuilderContent()).toBe(before)
  })
})
