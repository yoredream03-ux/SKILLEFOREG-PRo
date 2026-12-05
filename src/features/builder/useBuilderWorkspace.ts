import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BUILDER_KEY,
  loadBuilderWorkspaceResult,
  preserveBuilderRecovery,
  saveBuilderWorkspace,
  type BuilderFile,
  type BuilderLoadStatus,
  type BuilderSkill,
  type BuilderWorkspace,
} from './builderStore'

export type BuilderSaveStatus = 'saved' | 'error'

export interface BuilderWorkspaceApi {
  readonly workspace: BuilderWorkspace
  readonly activeSkill: BuilderSkill | null
  readonly activeFile: BuilderFile | null
  readonly saveStatus: BuilderSaveStatus
  readonly loadStatus: BuilderLoadStatus
  /** Raw stored drafts preserved when the initial load failed. */
  readonly recoveryRaw: string | null
  readonly setWorkspace: (updater: (workspace: BuilderWorkspace) => BuilderWorkspace) => void
  /** Persist a replacement immediately; returns false when storage rejects it. */
  readonly replaceWorkspace: (workspace: BuilderWorkspace) => boolean
  /** Retry the last write after a quota/private-mode failure. */
  readonly retrySave: () => boolean
  /** Hide the recovery notice without deleting the preserved copy. */
  readonly dismissLoadWarning: () => void
}

/**
 * Builder state is persisted on every change under `skillforge:v5:builder:workspace`.
 * The explicit Save action publishes the active draft into My Skills/Marketplace.
 *
 * `saveStatus` is surfaced to the page: silently swallowing a failed write would
 * make edits look durable when they only exist in memory. Corrupt stored drafts
 * are preserved under a recovery key instead of being overwritten by defaults.
 */
export function useBuilderWorkspace(): BuilderWorkspaceApi {
  const storage = typeof window === 'undefined' ? undefined : window.localStorage
  const [initialLoad] = useState(() => loadBuilderWorkspaceResult(storage))
  const blockedInitialSave =
    initialLoad.status === 'corrupt' || initialLoad.status === 'version'

  const [workspace, setWorkspaceState] = useState<BuilderWorkspace>(initialLoad.workspace)
  const [saveStatus, setSaveStatus] = useState<BuilderSaveStatus>('saved')
  const [loadStatus, setLoadStatus] = useState<BuilderLoadStatus>(initialLoad.status)
  const [recoveryRaw, setRecoveryRaw] = useState<string | null>(
    blockedInitialSave ? initialLoad.raw : null,
  )

  const latestWorkspace = useRef(workspace)
  /** Skip the write caused by a storage event from another tab. */
  const remoteUpdate = useRef(false)

  useEffect(() => {
    latestWorkspace.current = workspace

    if (remoteUpdate.current) {
      remoteUpdate.current = false
      return
    }

    // Preserve unreadable drafts until the user edits or replaces them.
    // Reference equality also covers StrictMode's double effect invocation.
    if (blockedInitialSave && workspace === initialLoad.workspace) {
      preserveBuilderRecovery(storage, initialLoad.raw)
      return
    }

    setSaveStatus(saveBuilderWorkspace(storage, workspace) ? 'saved' : 'error')
  }, [blockedInitialSave, initialLoad.raw, initialLoad.workspace, storage, workspace])

  // Adopt draft changes written by another tab instead of overwriting them.
  useEffect(() => {
    if (typeof window === 'undefined') return

    function handleStorage(event: StorageEvent) {
      if (event.key !== BUILDER_KEY || event.newValue === null) return

      const next = loadBuilderWorkspaceResult(storage)
      if (next.status !== 'ok') return
      if (JSON.stringify(next.workspace) === JSON.stringify(latestWorkspace.current)) return

      remoteUpdate.current = true
      latestWorkspace.current = next.workspace
      setLoadStatus('ok')
      setWorkspaceState(next.workspace)
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [storage])

  const setWorkspace = useCallback(
    (updater: (current: BuilderWorkspace) => BuilderWorkspace) => {
      setWorkspaceState((current) => updater(current))
    },
    [],
  )

  const replaceWorkspace = useCallback(
    (next: BuilderWorkspace) => {
      const ok = saveBuilderWorkspace(storage, next)
      setSaveStatus(ok ? 'saved' : 'error')
      if (!ok) return false

      latestWorkspace.current = next
      setWorkspaceState(next)
      setLoadStatus('ok')
      return true
    },
    [storage],
  )

  const retrySave = useCallback(() => {
    const ok = saveBuilderWorkspace(storage, latestWorkspace.current)
    setSaveStatus(ok ? 'saved' : 'error')
    return ok
  }, [storage])

  const dismissLoadWarning = useCallback(() => {
    setLoadStatus('ok')
    setRecoveryRaw(null)
  }, [])

  const activeSkill = useMemo(
    () => workspace.skills.find((skill) => skill.id === workspace.activeSkillId) ?? null,
    [workspace],
  )

  const activeFile = useMemo(() => {
    if (!activeSkill) return null
    return activeSkill.files.find((file) => file.id === activeSkill.activeFileId) ?? activeSkill.files[0] ?? null
  }, [activeSkill])

  return {
    workspace,
    activeSkill,
    activeFile,
    saveStatus,
    loadStatus,
    recoveryRaw,
    setWorkspace,
    replaceWorkspace,
    retrySave,
    dismissLoadWarning,
  }
}
