import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '@/app/providers'
import {
  BUILDER_KEY,
  createSkill,
  createDefaultWorkspace,
  type BuilderWorkspace,
} from '@/features/builder/builderStore'
import { useBuilderWorkspace } from '@/features/builder/useBuilderWorkspace'
import { APP_DATA_KEY, createDefaultData } from '@/store/appData'
import { useAppData } from '@/store/AppDataProvider'

function AppDataProbe() {
  const { savedIds } = useAppData()
  return <span data-testid="saved-count">{savedIds.size}</span>
}

function BuilderProbe() {
  const { workspace, activeSkill } = useBuilderWorkspace()
  return (
    <span data-testid="builder-state">
      {workspace.skills.length}:{activeSkill?.meta.name.en ?? 'none'}
    </span>
  )
}

function dispatchStorage(key: string, value: string) {
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: value }))
}

describe('cross-tab synchronization', () => {
  it('adopts AppData written by another tab without losing the local value', async () => {
    render(
      <AppProviders>
        <AppDataProbe />
      </AppProviders>,
    )

    expect(screen.getByTestId('saved-count')).toHaveTextContent('2')

    const defaults = createDefaultData()
    const next = {
      ...defaults,
      library: {
        ...defaults.library,
        saved: [...defaults.library.saved, 'skill-prompt-architect'],
      },
    }
    window.localStorage.setItem(APP_DATA_KEY, JSON.stringify(next))
    dispatchStorage(APP_DATA_KEY, JSON.stringify(next))

    await waitFor(() => expect(screen.getByTestId('saved-count')).toHaveTextContent('3'))
  })

  it('adopts Builder drafts written by another tab', async () => {
    render(
      <AppProviders>
        <BuilderProbe />
      </AppProviders>,
    )

    expect(screen.getByTestId('builder-state')).toHaveTextContent('1:My First Skill')

    const next: BuilderWorkspace = createSkill(createDefaultWorkspace(), 'Cross Tab Skill')
    window.localStorage.setItem(BUILDER_KEY, JSON.stringify(next))
    dispatchStorage(BUILDER_KEY, JSON.stringify(next))

    await waitFor(() =>
      expect(screen.getByTestId('builder-state')).toHaveTextContent('2:Cross Tab Skill'),
    )
  })
})
