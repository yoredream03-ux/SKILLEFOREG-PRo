import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  APP_DATA_KEY,
  APP_DATA_RECOVERY_KEY,
  createDefaultData,
  loadAppDataResult,
  saveAppData,
} from '@/store/appData'
import {
  BUILDER_KEY,
  BUILDER_RECOVERY_KEY,
  loadBuilderWorkspaceResult,
} from '@/features/builder/builderStore'
import { renderApp } from './test-utils'

describe('workspace load and save status', () => {
  it('reports empty, corrupt and unsupported payloads separately', () => {
    expect(loadAppDataResult(window.localStorage).status).toBe('empty')

    window.localStorage.setItem(APP_DATA_KEY, '{broken')
    expect(loadAppDataResult(window.localStorage).status).toBe('corrupt')

    window.localStorage.setItem(APP_DATA_KEY, JSON.stringify({ schemaVersion: 99 }))
    expect(loadAppDataResult(window.localStorage).status).toBe('version')

    window.localStorage.setItem(APP_DATA_KEY, JSON.stringify(createDefaultData()))
    expect(loadAppDataResult(window.localStorage).status).toBe('ok')

    // A matching version with missing required shape is still corruption.
    window.localStorage.setItem(
      APP_DATA_KEY,
      JSON.stringify({ schemaVersion: 1, profile: { xp: 10, reputation: 2 } }),
    )
    expect(loadAppDataResult(window.localStorage).status).toBe('corrupt')
  })

  it('returns false when the workspace write is rejected', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })
    expect(saveAppData(window.localStorage, createDefaultData())).toBe(false)
  })

  it('preserves corrupt app data and shows a recovery banner instead of overwriting it', async () => {
    const user = userEvent.setup({ delay: null })
    const raw = '{"schemaVersion":1,"profile":'
    window.localStorage.setItem(APP_DATA_KEY, raw)

    renderApp('/')

    expect(await screen.findByText('Stored data could not be loaded')).toBeInTheDocument()
    expect(window.localStorage.getItem(APP_DATA_KEY)).toBe(raw)
    expect(window.localStorage.getItem(APP_DATA_RECOVERY_KEY)).toBe(raw)

    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    await waitFor(() =>
      expect(screen.queryByText('Stored data could not be loaded')).not.toBeInTheDocument(),
    )
    // Dismissing hides the notice but keeps the recovery copy.
    expect(window.localStorage.getItem(APP_DATA_RECOVERY_KEY)).toBe(raw)
  })

  it('does not overwrite a corrupt payload under StrictMode double effects', async () => {
    const raw = '{"schemaVersion":1,"profile":'
    window.localStorage.setItem(APP_DATA_KEY, raw)

    renderApp('/', { strict: true })

    expect(await screen.findByText('Stored data could not be loaded')).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem(APP_DATA_RECOVERY_KEY)).toBe(raw))
    expect(window.localStorage.getItem(APP_DATA_KEY)).toBe(raw)
  })

  it('does not overwrite corrupt drafts under StrictMode double effects', async () => {
    const raw = '{"schemaVersion":1,"skills":'
    window.localStorage.setItem(BUILDER_KEY, raw)

    renderApp('/builder', { strict: true })
    await screen.findByRole('heading', { level: 1, name: 'Build skills in the browser' })

    expect(await screen.findByText('Stored drafts could not be loaded')).toBeInTheDocument()
    await waitFor(() => expect(window.localStorage.getItem(BUILDER_RECOVERY_KEY)).toBe(raw))
    expect(window.localStorage.getItem(BUILDER_KEY)).toBe(raw)
  })

  it('shows a save failure on every route and retries successfully', async () => {
    const user = userEvent.setup({ delay: null })
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    renderApp('/settings')
    await screen.findByRole('heading', { level: 1, name: 'Make the workspace yours' })

    expect(await screen.findByText('Changes are not being saved')).toBeInTheDocument()

    setItem.mockRestore()
    await user.click(screen.getByRole('button', { name: 'Retry save' }))

    expect(await screen.findByText('Workspace saved.')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByText('Changes are not being saved')).not.toBeInTheDocument(),
    )
  })

  it('preserves corrupt builder drafts instead of overwriting them', async () => {
    const raw = '{"schemaVersion":1,"skills":'
    window.localStorage.setItem(BUILDER_KEY, raw)

    renderApp('/builder')
    await screen.findByRole('heading', { level: 1, name: 'Build skills in the browser' })

    expect(await screen.findByText('Stored drafts could not be loaded')).toBeInTheDocument()
    expect(window.localStorage.getItem(BUILDER_KEY)).toBe(raw)
    expect(window.localStorage.getItem(BUILDER_RECOVERY_KEY)).toBe(raw)
  })

  it('reports builder load status separately', () => {
    expect(loadBuilderWorkspaceResult(window.localStorage).status).toBe('empty')

    window.localStorage.setItem(BUILDER_KEY, '{broken')
    expect(loadBuilderWorkspaceResult(window.localStorage).status).toBe('corrupt')

    window.localStorage.setItem(BUILDER_KEY, JSON.stringify({ schemaVersion: 9 }))
    expect(loadBuilderWorkspaceResult(window.localStorage).status).toBe('version')
  })
})
