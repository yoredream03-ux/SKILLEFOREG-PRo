import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  APP_DATA_BACKUP_PREFIX,
  APP_DATA_KEY,
  createDefaultData,
  exportAppData,
} from '@/store/appData'
import { renderApp } from './test-utils'

function seedBackup(xp = 5000, keySuffix = 'seed', timestamp = Date.now()): string {
  const key = `${APP_DATA_BACKUP_PREFIX}${timestamp}-${keySuffix}`
  window.localStorage.setItem(
    key,
    exportAppData({
      ...createDefaultData(),
      profile: { xp, reputation: 12 },
      library: { saved: [], favorites: [], progress: {} },
    }),
  )
  return key
}

async function openSettings() {
  renderApp('/settings')
  await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })
}

describe('local backup restore', () => {
  it('lists an import backup and restores it after confirmation', async () => {
    const user = userEvent.setup({ delay: null })
    seedBackup()
    await openSettings()

    expect(await screen.findByText('Local backups')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Restore' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Restore this backup?')
    await user.click(within(dialog).getByRole('button', { name: 'Restore backup' }))

    expect(await screen.findByText('Backup restored.')).toBeInTheDocument()
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem(APP_DATA_KEY) ?? '{}') as {
        profile: { xp: number }
      }
      expect(stored.profile.xp).toBe(5000)
    })
  })

  it('deletes one backup and then all remaining backups', async () => {
    const user = userEvent.setup({ delay: null })
    const first = seedBackup(4100, 'first', 1_000)
    const second = seedBackup(4200, 'second', 2_000)
    await openSettings()

    expect(await screen.findByText('Local backups')).toBeInTheDocument()
    // Newest first: the second backup is the first row.
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    let dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Delete this backup?')
    await user.click(within(dialog).getByRole('button', { name: 'Delete backup' }))
    await waitFor(() => expect(window.localStorage.getItem(second)).toBeNull())
    expect(window.localStorage.getItem(first)).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Delete all backups' }))
    dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Delete all local backups?')
    await user.click(within(dialog).getByRole('button', { name: 'Delete all' }))
    await waitFor(() => expect(window.localStorage.getItem(first)).toBeNull())
    expect(await screen.findByText('All local backups deleted.')).toBeInTheDocument()
  })

  it('keeps a backup when its delete confirmation is cancelled', async () => {
    const user = userEvent.setup({ delay: null })
    const key = seedBackup(4300, 'keep', 3_000)
    await openSettings()

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))

    expect(window.localStorage.getItem(key)).not.toBeNull()
    expect(screen.queryByText('Backup deleted.')).not.toBeInTheDocument()
  })

  it('rejects a corrupt backup without changing the workspace', async () => {
    const user = userEvent.setup({ delay: null })
    const key = `${APP_DATA_BACKUP_PREFIX}${Date.now()}-broken`
    window.localStorage.setItem(key, '{broken')
    await openSettings()

    const before = window.localStorage.getItem(APP_DATA_KEY)
    await user.click(screen.getByRole('button', { name: 'Restore' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Restore backup' }))

    expect(await screen.findByText('That backup is corrupt and was not restored.')).toBeInTheDocument()
    expect(window.localStorage.getItem(APP_DATA_KEY)).toBe(before)
  })
})
