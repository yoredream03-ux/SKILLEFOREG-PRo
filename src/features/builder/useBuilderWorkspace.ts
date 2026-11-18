import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  loadBuilderWorkspace,
  saveBuilderWorkspace,
  type BuilderFile,
  type BuilderSkill,
  type BuilderWorkspace,
} from './builderStore'

export interface BuilderWorkspaceApi {
  readonly workspace: BuilderWorkspace
  readonly activeSkill: BuilderSkill | null
  readonly activeFile: BuilderFile | null
  readonly setWorkspace: (updater: (workspace: BuilderWorkspace) => BuilderWorkspace) => void
}

/**
 * Builder state is persisted on every change under `skillforge:v5:builder:workspace`.
 * The explicit Save action publishes the active draft into My Skills/Marketplace.
 */
export function useBuilderWorkspace(): BuilderWorkspaceApi {
  const [workspace, setWorkspaceState] = useState<BuilderWorkspace>(() =>
    loadBuilderWorkspace(typeof window === 'undefined' ? undefined : window.localStorage),
  )

  useEffect(() => {
    saveBuilderWorkspace(window.localStorage, workspace)
  }, [workspace])

  const setWorkspace = useCallback(
    (updater: (current: BuilderWorkspace) => BuilderWorkspace) => {
      setWorkspaceState((current) => updater(current))
    },
    [],
  )

  const activeSkill = useMemo(
    () => workspace.skills.find((skill) => skill.id === workspace.activeSkillId) ?? null,
    [workspace],
  )

  const activeFile = useMemo(() => {
    if (!activeSkill) return null
    return activeSkill.files.find((file) => file.id === activeSkill.activeFileId) ?? activeSkill.files[0] ?? null
  }, [activeSkill])

  return { workspace, activeSkill, activeFile, setWorkspace }
}
