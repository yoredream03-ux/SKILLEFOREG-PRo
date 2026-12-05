import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  SCHEMA_VERSION,
  appDataReducer,
  createDefaultData,
  deletedSkillCount,
  loadAppDataResult,
  preserveAppDataRecovery,
  resolveProfile,
  resolveSkills,
  saveAppData,
  type AppData,
  type AppDataLoadStatus,
  type SkillPatch,
} from './appData'
import { APP_DATA_KEY } from './keys'
import type { Review, Skill, UserProfile } from '@/types/domain'

export type AppDataSaveStatus = 'saved' | 'error'

interface AppDataState {
  readonly data: AppData
  readonly skills: readonly Skill[]
  readonly profile: UserProfile
  readonly savedIds: ReadonlySet<string>
  readonly favoriteIds: ReadonlySet<string>
  readonly helpfulReviewIds: ReadonlySet<string>
  readonly deletedCount: number
  /** Whether the most recent workspace write reached localStorage. */
  readonly saveStatus: AppDataSaveStatus
  readonly lastSavedAt: number | null
  /** Why the initial workspace load fell back to defaults, if it did. */
  readonly loadStatus: AppDataLoadStatus
  /** Raw payload preserved when the stored workspace could not be parsed. */
  readonly recoveryRaw: string | null
}

interface AppDataActions {
  readonly toggleLibrary: (skillId: string) => void
  readonly toggleFavorite: (skillId: string) => void
  readonly saveSkill: (skillId: string, patch: SkillPatch) => void
  readonly deleteSkill: (skillId: string) => void
  readonly restoreSkill: (skillId: string) => void
  readonly restoreAllSkills: () => void
  /** Upsert a builder-created skill into the local catalog. */
  readonly publishLocalSkill: (skill: Skill) => void
  /** Remove a builder-created skill and its library references. */
  readonly removeLocalSkill: (skillId: string) => void
  /** Add or replace the current profile's review for a skill. */
  readonly addReview: (review: Review) => void
  /** Toggle the current profile's helpful vote on a review. */
  readonly toggleReviewHelpful: (reviewId: string) => void
  /** Retry the last failed workspace write. */
  readonly retrySave: () => boolean
  /** Replace the entire workspace and persist it before reporting success. */
  readonly replaceData: (data: AppData) => boolean
  /** Reset to the shipped defaults and persist before reporting success. */
  readonly resetData: () => boolean
  /** Stop showing the load-recovery banner without deleting the recovery copy. */
  readonly dismissLoadWarning: () => void
}

const StateContext = createContext<AppDataState | null>(null)
const ActionsContext = createContext<AppDataActions | null>(null)

export { APP_DATA_KEY }

export function AppDataProvider({ children }: { children: ReactNode }) {
  const storage = typeof window === 'undefined' ? undefined : window.localStorage
  const [initialLoad] = useState(() => loadAppDataResult(storage))
  const blockedInitialSave =
    initialLoad.status === 'corrupt' || initialLoad.status === 'version'

  const [data, dispatch] = useReducer(appDataReducer, initialLoad.data)
  const [saveStatus, setSaveStatus] = useState<AppDataSaveStatus>('saved')
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null)
  const [loadStatus, setLoadStatus] = useState<AppDataLoadStatus>(initialLoad.status)
  const [recoveryRaw, setRecoveryRaw] = useState<string | null>(
    blockedInitialSave ? initialLoad.raw : null,
  )

  const latestData = useRef(data)
  /** Skip the write caused by a storage event from another tab. */
  const remoteUpdate = useRef(false)

  useEffect(() => {
    latestData.current = data

    if (remoteUpdate.current) {
      remoteUpdate.current = false
      return
    }

    // Keep the unreadable payload intact until the user actually changes
    // something. Checking reference equality also makes the guard safe under
    // StrictMode's double effect invocation.
    if (blockedInitialSave && data === initialLoad.data) {
      preserveAppDataRecovery(storage, initialLoad.raw)
      return
    }

    const ok = saveAppData(storage, data)
    setSaveStatus(ok ? 'saved' : 'error')
    if (ok) setLastSavedAt(Date.now())
  }, [blockedInitialSave, data, initialLoad.data, initialLoad.raw, storage])

  // Mirror workspace changes made in another tab instead of letting the last
  // writer silently overwrite the other tab's library, reviews or skills.
  useEffect(() => {
    if (typeof window === 'undefined') return

    function handleStorage(event: StorageEvent) {
      if (event.key !== APP_DATA_KEY || event.newValue === null) return

      const next = loadAppDataResult(storage)
      if (next.status !== 'ok') return
      if (JSON.stringify(next.data) === JSON.stringify(latestData.current)) return

      remoteUpdate.current = true
      latestData.current = next.data
      setLoadStatus('ok')
      dispatch({ type: 'data/replace', data: next.data })
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [storage])

  const retrySave = useCallback(() => {
    const ok = saveAppData(storage, latestData.current)
    setSaveStatus(ok ? 'saved' : 'error')
    if (ok) setLastSavedAt(Date.now())
    return ok
  }, [storage])

  const replaceData = useCallback(
    (next: AppData) => {
      if (next.schemaVersion !== SCHEMA_VERSION) return false
      const ok = saveAppData(storage, next)
      setSaveStatus(ok ? 'saved' : 'error')
      if (!ok) return false

      latestData.current = next
      dispatch({ type: 'data/replace', data: next })
      setLastSavedAt(Date.now())
      setLoadStatus('ok')
      return true
    },
    [storage],
  )

  const resetData = useCallback(() => {
    const next = createDefaultData()
    const ok = saveAppData(storage, next)
    setSaveStatus(ok ? 'saved' : 'error')
    if (!ok) return false

    latestData.current = next
    dispatch({ type: 'data/reset' })
    setLastSavedAt(Date.now())
    setLoadStatus('ok')
    return true
  }, [storage])

  const dismissLoadWarning = useCallback(() => {
    setLoadStatus('ok')
    setRecoveryRaw(null)
  }, [])

  const state = useMemo<AppDataState>(() => {
    const savedIds = new Set(data.library.saved)
    const favoriteIds = new Set(data.library.favorites)
    return {
      data,
      skills: resolveSkills(data),
      profile: resolveProfile(data),
      savedIds,
      favoriteIds,
      helpfulReviewIds: new Set(data.reviewHelpfulIds),
      deletedCount: deletedSkillCount(data),
      saveStatus,
      lastSavedAt,
      loadStatus,
      recoveryRaw,
    }
  }, [data, lastSavedAt, loadStatus, recoveryRaw, saveStatus])

  const actions = useMemo<AppDataActions>(
    () => ({
      toggleLibrary: (skillId) => dispatch({ type: 'library/toggle', skillId }),
      toggleFavorite: (skillId) => dispatch({ type: 'library/favorite', skillId }),
      saveSkill: (skillId, patch) => dispatch({ type: 'skill/save', skillId, patch }),
      deleteSkill: (skillId) => dispatch({ type: 'skill/delete', skillId }),
      restoreSkill: (skillId) => dispatch({ type: 'skill/restore', skillId }),
      restoreAllSkills: () => dispatch({ type: 'skills/restoreAll' }),
      publishLocalSkill: (skill) => dispatch({ type: 'skill/localPublish', skill }),
      removeLocalSkill: (skillId) => dispatch({ type: 'skill/localRemove', skillId }),
      addReview: (review) => dispatch({ type: 'review/add', review }),
      toggleReviewHelpful: (reviewId) => dispatch({ type: 'review/helpful', reviewId }),
      retrySave,
      replaceData,
      resetData,
      dismissLoadWarning,
    }),
    [dismissLoadWarning, replaceData, resetData, retrySave],
  )

  return (
    <StateContext value={state}>
      <ActionsContext value={actions}>{children}</ActionsContext>
    </StateContext>
  )
}

export function useAppData(): AppDataState {
  const context = useContext(StateContext)
  if (!context) throw new Error('useAppData must be used inside <AppDataProvider>')
  return context
}

export function useAppActions(): AppDataActions {
  const context = useContext(ActionsContext)
  if (!context) throw new Error('useAppActions must be used inside <AppDataProvider>')
  return context
}
