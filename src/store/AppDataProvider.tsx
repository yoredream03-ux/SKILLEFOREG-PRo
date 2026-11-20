import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import {
  appDataReducer,
  deletedSkillCount,
  loadAppData,
  resolveProfile,
  resolveSkills,
  saveAppData,
  type AppData,
  type SkillPatch,
} from './appData'
import { APP_DATA_KEY } from './keys'
import type { Review, Skill, UserProfile } from '@/types/domain'

interface AppDataState {
  readonly data: AppData
  readonly skills: readonly Skill[]
  readonly profile: UserProfile
  readonly savedIds: ReadonlySet<string>
  readonly favoriteIds: ReadonlySet<string>
  readonly helpfulReviewIds: ReadonlySet<string>
  readonly deletedCount: number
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
  /** Replace the entire workspace after a validated import. */
  readonly replaceData: (data: AppData) => void
  /** Reset the workspace to the shipped defaults. */
  readonly resetData: () => void
}

const StateContext = createContext<AppDataState | null>(null)
const ActionsContext = createContext<AppDataActions | null>(null)

export { APP_DATA_KEY }

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(appDataReducer, undefined, () => loadAppData(window.localStorage))

  useEffect(() => {
    saveAppData(window.localStorage, data)
  }, [data])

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
    }
  }, [data])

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
      replaceData: (next) => dispatch({ type: 'data/replace', data: next }),
      resetData: () => dispatch({ type: 'data/reset' }),
    }),
    [],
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
