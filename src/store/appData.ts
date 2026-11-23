import { currentProfileId, demoProfiles, demoSkills } from '@/data/demo'
import { demoReviews } from '@/data/reviews'
import { categoryOrder, levelKeys } from '@/lib/taxonomy'
import { isValidReview, MAX_LOCAL_REVIEWS } from '@/lib/reviews'
import type { CategoryId, LocalizedText, Review, Skill, SkillLevel, UserProfile } from '@/types/domain'
import { APP_DATA_KEY } from './keys'

export { APP_DATA_KEY }
export const SCHEMA_VERSION = 1 as const

export interface SkillPatch {
  readonly name?: Partial<Skill['name']>
  readonly tagline?: Partial<Skill['tagline']>
  readonly description?: Partial<Skill['description']>
  readonly category?: CategoryId
  readonly level?: SkillLevel
}

export interface SkillOverride {
  readonly patch: SkillPatch
  readonly deleted: boolean
}

export interface AppData {
  readonly schemaVersion: typeof SCHEMA_VERSION
  readonly profile: { readonly xp: number; readonly reputation: number }
  readonly library: {
    readonly saved: readonly string[]
    readonly favorites: readonly string[]
    readonly progress: Readonly<Record<string, number>>
  }
  readonly overrides: Readonly<Record<string, SkillOverride>>
  /** Skills created in the Builder (Phase 4). Kept here so exports are complete. */
  readonly localSkills: readonly Skill[]
  /** Reviews written in this browser (Community, Phase 5). */
  readonly reviews: readonly Review[]
  /** Review ids the current user marked as helpful. */
  readonly reviewHelpfulIds: readonly string[]
}

export type AppDataAction =
  | { readonly type: 'library/toggle'; readonly skillId: string }
  | { readonly type: 'library/favorite'; readonly skillId: string }
  | { readonly type: 'skill/save'; readonly skillId: string; readonly patch: SkillPatch }
  | { readonly type: 'skill/delete'; readonly skillId: string }
  | { readonly type: 'skill/restore'; readonly skillId: string }
  | { readonly type: 'skills/restoreAll' }
  | { readonly type: 'skill/localPublish'; readonly skill: Skill }
  | { readonly type: 'skill/localRemove'; readonly skillId: string }
  | { readonly type: 'review/add'; readonly review: Review }
  | { readonly type: 'review/helpful'; readonly reviewId: string }
  | { readonly type: 'data/replace'; readonly data: AppData }
  | { readonly type: 'data/reset' }

export function createDefaultData(): AppData {
  const profile = demoProfiles.find((entry) => entry.id === currentProfileId) ?? demoProfiles[0]
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: { xp: profile?.xp ?? 0, reputation: profile?.reputation ?? 0 },
    library: {
      saved: ['skill-agent-orchard', 'skill-retrieval-weaver'],
      favorites: [],
      progress: { 'skill-agent-orchard': 66, 'skill-retrieval-weaver': 45 },
    },
    overrides: {},
    localSkills: [],
    reviews: [],
    reviewHelpfulIds: [],
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return Array.from(new Set(value.filter((entry): entry is string => typeof entry === 'string')))
}

function textPatch(value: unknown): Partial<Skill['name']> | undefined {
  if (!isRecord(value)) return undefined
  const patch: { en?: string; ar?: string } = {}
  if (typeof value.en === 'string') patch.en = value.en
  if (typeof value.ar === 'string') patch.ar = value.ar
  return Object.keys(patch).length > 0 ? patch : undefined
}

function categoryValue(value: unknown): CategoryId | undefined {
  return typeof value === 'string' && (categoryOrder as readonly string[]).includes(value)
    ? (value as CategoryId)
    : undefined
}

function levelValue(value: unknown): SkillLevel | undefined {
  return typeof value === 'string' && Object.hasOwn(levelKeys, value)
    ? (value as SkillLevel)
    : undefined
}

function parsePatch(value: unknown): SkillPatch {
  if (!isRecord(value)) return {}
  return {
    name: textPatch(value.name),
    tagline: textPatch(value.tagline),
    description: textPatch(value.description),
    category: categoryValue(value.category),
    level: levelValue(value.level),
  }
}

function parseOverride(value: unknown): SkillOverride | null {
  if (!isRecord(value)) return null
  return { patch: parsePatch(value.patch), deleted: value.deleted === true }
}

function localizedText(value: unknown): LocalizedText | null {
  if (!isRecord(value)) return null
  if (typeof value.en !== 'string' || typeof value.ar !== 'string') return null
  return { en: value.en, ar: value.ar }
}

function parseReview(value: unknown): Review | null {
  if (!isRecord(value)) return null
  const id = typeof value.id === 'string' ? value.id : null
  const skillId = typeof value.skillId === 'string' ? value.skillId : null
  const authorId = typeof value.authorId === 'string' ? value.authorId : null
  const body = localizedText(value.body)
  const createdAt = typeof value.createdAt === 'string' ? value.createdAt : null
  const rating = Number(value.rating)
  const helpfulCount = Number(value.helpfulCount)
  if (!id || !skillId || !authorId || !body || !createdAt) return null
  if (!Number.isFinite(rating) || !Number.isFinite(helpfulCount)) return null

  const review: Review = {
    id,
    skillId,
    authorId,
    rating: Math.trunc(rating),
    body,
    createdAt,
    helpfulCount: Math.max(0, Math.trunc(helpfulCount)),
  }
  return isValidReview(review) ? review : null
}

function knownSkillIds(localSkills: readonly Skill[]): Set<string> {
  return new Set([...demoSkills.map((skill) => skill.id), ...localSkills.map((skill) => skill.id)])
}

/**
 * Parse persisted data defensively. Anything malformed is discarded rather
 * than allowed to crash the workspace; unknown keys never reach the UI.
 */
export function parseAppData(raw: string | null): AppData {
  if (!raw) return createDefaultData()

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return createDefaultData()
  }

  if (!isRecord(parsed) || parsed.schemaVersion !== SCHEMA_VERSION) {
    return createDefaultData()
  }

  const defaults = createDefaultData()
  const profile = isRecord(parsed.profile) ? parsed.profile : {}
  const xp = Number(profile.xp)
  const reputation = Number(profile.reputation)
  const library = isRecord(parsed.library) ? parsed.library : {}
  const localSkills = Array.isArray(parsed.localSkills)
    ? parsed.localSkills.filter(isImportableLocalSkill)
    : []
  const ids = knownSkillIds(localSkills)

  const saved = stringArray(library.saved).filter((id) => ids.has(id))
  const favorites = stringArray(library.favorites).filter((id) => ids.has(id))
  const progress: Record<string, number> = {}
  if (isRecord(library.progress)) {
    for (const [id, value] of Object.entries(library.progress)) {
      const numeric = Number(value)
      if (ids.has(id) && Number.isFinite(numeric)) {
        progress[id] = Math.min(100, Math.max(0, numeric))
      }
    }
  }

  const overrides: Record<string, SkillOverride> = {}
  if (isRecord(parsed.overrides)) {
    for (const [id, value] of Object.entries(parsed.overrides)) {
      const override = parseOverride(value)
      if (ids.has(id) && override) overrides[id] = override
    }
  }

  const profileIds = new Set(demoProfiles.map((profile) => profile.id))
  const reviews: Review[] = []
  if (Array.isArray(parsed.reviews)) {
    for (const value of parsed.reviews) {
      if (reviews.length >= MAX_LOCAL_REVIEWS) break
      const review = parseReview(value)
      if (!review) continue
      if (!ids.has(review.skillId) || !profileIds.has(review.authorId)) continue
      if (reviews.some((entry) => entry.id === review.id)) continue
      reviews.push(review)
    }
  }

  const reviewIds = new Set([...demoReviews.map((review) => review.id), ...reviews.map((review) => review.id)])
  const reviewHelpfulIds = stringArray(parsed.reviewHelpfulIds).filter((id) => reviewIds.has(id))

  return {
    schemaVersion: SCHEMA_VERSION,
    profile: {
      xp: Number.isFinite(xp) ? Math.max(0, xp) : defaults.profile.xp,
      reputation: Number.isFinite(reputation) ? Math.max(0, reputation) : defaults.profile.reputation,
    },
    library: { saved, favorites, progress },
    overrides,
    localSkills,
    reviews,
    reviewHelpfulIds,
  }
}

export function loadAppData(storage?: Pick<Storage, 'getItem'>): AppData {
  if (!storage) return createDefaultData()
  try {
    return parseAppData(storage.getItem(APP_DATA_KEY))
  } catch {
    return createDefaultData()
  }
}

/** Pretty-printed JSON for a portable, human-readable workspace export. */
export function exportAppData(data: AppData): string {
  return JSON.stringify(data, null, 2)
}

export type AppDataImportError = 'empty' | 'json' | 'version' | 'shape'

export type AppDataImportResult =
  | { readonly ok: true; readonly data: AppData }
  | { readonly ok: false; readonly reason: AppDataImportError }

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
}

/**
 * Strict shape check for builder-created skills. Persisted data is already
 * parsed defensively, but an imported skill must be complete enough to render
 * without falling back to placeholders.
 */
function isImportableLocalSkill(value: unknown): value is Skill {
  if (!isRecord(value)) return false
  const strings = ['id', 'slug', 'version', 'authorId', 'install', 'updatedAt'] as const
  if (!strings.every((key) => typeof value[key] === 'string' && value[key].length > 0)) return false
  // Empty SKILL.md files are valid in the Builder, so its exports must round-trip.
  if (typeof value.content !== 'string') return false
  if (!localizedText(value.name) || !localizedText(value.tagline) || !localizedText(value.description)) {
    return false
  }
  if (!categoryValue(value.category) || !levelValue(value.level)) return false
  if (!isStringList(value.tags) || !isStringList(value.compatibility)) return false
  if (!Array.isArray(value.requirements) || !value.requirements.every((entry) => localizedText(entry))) {
    return false
  }
  const numbers = ['rating', 'reviewCount', 'usageCount', 'progress'] as const
  if (!numbers.every((key) => Number.isFinite(Number(value[key])))) return false
  const booleans = ['verified', 'featured', 'trending', 'isDemo'] as const
  return booleans.every((key) => typeof value[key] === 'boolean')
}

/**
 * Validate an imported workspace file before it replaces live state.
 * Unlike the forgiving localStorage restore path, import fails loudly on a
 * corrupt file and never partially applies it.
 */
export function validateAppDataImport(raw: string | null): AppDataImportResult {
  if (!raw || raw.trim().length === 0) return { ok: false, reason: 'empty' }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, reason: 'json' }
  }

  if (!isRecord(parsed)) return { ok: false, reason: 'shape' }
  if (parsed.schemaVersion !== SCHEMA_VERSION) return { ok: false, reason: 'version' }

  const profile = parsed.profile
  const library = parsed.library
  if (!isRecord(profile) || !isRecord(library)) return { ok: false, reason: 'shape' }
  if (!Number.isFinite(Number(profile.xp)) || !Number.isFinite(Number(profile.reputation))) {
    return { ok: false, reason: 'shape' }
  }
  if (!isStringList(library.saved) || !isStringList(library.favorites)) {
    return { ok: false, reason: 'shape' }
  }
  if (!isRecord(library.progress)) return { ok: false, reason: 'shape' }
  if (parsed.overrides !== undefined && !isRecord(parsed.overrides)) {
    return { ok: false, reason: 'shape' }
  }

  const localSkills = parsed.localSkills ?? []
  if (!Array.isArray(localSkills) || !localSkills.every(isImportableLocalSkill)) {
    return { ok: false, reason: 'shape' }
  }

  const ids = knownSkillIds(localSkills)
  if (library.saved.some((id) => !ids.has(id)) || library.favorites.some((id) => !ids.has(id))) {
    return { ok: false, reason: 'shape' }
  }

  const profileIds = new Set(demoProfiles.map((entry) => entry.id))
  const reviews = parsed.reviews ?? []
  if (!Array.isArray(reviews)) return { ok: false, reason: 'shape' }
  for (const value of reviews) {
    const review = parseReview(value)
    if (!review) return { ok: false, reason: 'shape' }
    if (!ids.has(review.skillId) || !profileIds.has(review.authorId)) {
      return { ok: false, reason: 'shape' }
    }
  }

  if (parsed.reviewHelpfulIds !== undefined && !isStringList(parsed.reviewHelpfulIds)) {
    return { ok: false, reason: 'shape' }
  }

  return { ok: true, data: parseAppData(raw) }
}

export function saveAppData(storage: Pick<Storage, 'setItem'> | undefined, data: AppData): void {
  if (!storage) return
  try {
    storage.setItem(APP_DATA_KEY, JSON.stringify(data))
  } catch {
    /* quota or private mode: the UI keeps working in memory */
  }
}

function mergePatch(previous: SkillPatch, next: SkillPatch): SkillPatch {
  return {
    name: next.name ? { ...previous.name, ...next.name } : previous.name,
    tagline: next.tagline ? { ...previous.tagline, ...next.tagline } : previous.tagline,
    description: next.description ? { ...previous.description, ...next.description } : previous.description,
    category: next.category ?? previous.category,
    level: next.level ?? previous.level,
  }
}

export function appDataReducer(state: AppData, action: AppDataAction): AppData {
  switch (action.type) {
    case 'library/toggle': {
      const saved = state.library.saved.includes(action.skillId)
        ? state.library.saved.filter((id) => id !== action.skillId)
        : [...state.library.saved, action.skillId]
      return { ...state, library: { ...state.library, saved } }
    }

    case 'library/favorite': {
      const favorites = state.library.favorites.includes(action.skillId)
        ? state.library.favorites.filter((id) => id !== action.skillId)
        : [...state.library.favorites, action.skillId]
      return { ...state, library: { ...state.library, favorites } }
    }

    case 'skill/save': {
      const previous = state.overrides[action.skillId]
      const patch = mergePatch(previous?.patch ?? {}, action.patch)
      return {
        ...state,
        overrides: {
          ...state.overrides,
          [action.skillId]: { patch, deleted: false },
        },
      }
    }

    case 'skill/delete': {
      const previous = state.overrides[action.skillId]
      return {
        ...state,
        overrides: {
          ...state.overrides,
          [action.skillId]: { patch: previous?.patch ?? {}, deleted: true },
        },
      }
    }

    case 'skill/restore': {
      const previous = state.overrides[action.skillId]
      if (!previous) return state
      const overrides = { ...state.overrides }
      if (previous.patch && Object.keys(previous.patch).length > 0) {
        overrides[action.skillId] = { patch: previous.patch, deleted: false }
      } else {
        delete overrides[action.skillId]
      }
      return { ...state, overrides }
    }

    case 'skills/restoreAll': {
      const overrides: Record<string, SkillOverride> = {}
      for (const [id, override] of Object.entries(state.overrides)) {
        if (override.deleted) continue
        overrides[id] = override
      }
      return { ...state, overrides }
    }

    case 'skill/localPublish': {
      const exists = state.localSkills.some((skill) => skill.id === action.skill.id)
      const localSkills = exists
        ? state.localSkills.map((skill) => (skill.id === action.skill.id ? action.skill : skill))
        : [action.skill, ...state.localSkills]
      // A full local skill replaces any older patch-based override.
      const overrides = { ...state.overrides }
      delete overrides[action.skill.id]
      return { ...state, localSkills, overrides }
    }

    case 'skill/localRemove': {
      const overrides = { ...state.overrides }
      delete overrides[action.skillId]
      const progress = { ...state.library.progress }
      delete progress[action.skillId]
      const reviews = state.reviews.filter((review) => review.skillId !== action.skillId)
      const remainingReviewIds = new Set([
        ...demoReviews.map((review) => review.id),
        ...reviews.map((review) => review.id),
      ])
      const reviewHelpfulIds = state.reviewHelpfulIds.filter((id) => remainingReviewIds.has(id))
      return {
        ...state,
        localSkills: state.localSkills.filter((skill) => skill.id !== action.skillId),
        overrides,
        reviews,
        reviewHelpfulIds,
        library: {
          ...state.library,
          saved: state.library.saved.filter((id) => id !== action.skillId),
          favorites: state.library.favorites.filter((id) => id !== action.skillId),
          progress,
        },
      }
    }

    case 'review/add': {
      const review = action.review
      if (!isValidReview(review)) return state
      if (!knownSkillIds(state.localSkills).has(review.skillId)) return state
      if (!demoProfiles.some((profile) => profile.id === review.authorId)) return state
      // One review per author per skill: submitting again updates that review.
      const reviews = [
        review,
        ...state.reviews.filter(
          (entry) => !(entry.skillId === review.skillId && entry.authorId === review.authorId),
        ),
      ].slice(0, MAX_LOCAL_REVIEWS)
      return { ...state, reviews }
    }

    case 'review/helpful': {
      const validIds = new Set([
        ...demoReviews.map((review) => review.id),
        ...state.reviews.map((review) => review.id),
      ])
      if (!validIds.has(action.reviewId)) return state
      const voted = state.reviewHelpfulIds.includes(action.reviewId)
      return {
        ...state,
        reviewHelpfulIds: voted
          ? state.reviewHelpfulIds.filter((id) => id !== action.reviewId)
          : [...state.reviewHelpfulIds, action.reviewId],
      }
    }

    case 'data/replace': {
      if (action.data.schemaVersion !== SCHEMA_VERSION) return state
      return action.data
    }

    case 'data/reset':
      return createDefaultData()

    default:
      return state
  }
}

function applyPatch(skill: Skill, patch: SkillPatch): Skill {
  return {
    ...skill,
    name: { ...skill.name, ...patch.name },
    tagline: { ...skill.tagline, ...patch.tagline },
    description: { ...skill.description, ...patch.description },
    category: patch.category ?? skill.category,
    level: patch.level ?? skill.level,
  }
}

/** Resolve demo + local skills with local patches applied and deletions hidden. */
export function resolveSkills(state: AppData): Skill[] {
  const byId = new Map<string, Skill>()
  for (const skill of [...demoSkills, ...state.localSkills]) {
    byId.set(skill.id, skill)
  }

  return [...byId.values()].flatMap((skill) => {
    const override = state.overrides[skill.id]
    if (override?.deleted) return []
    return [override ? applyPatch(skill, override.patch) : skill]
  })
}

export function resolveProfile(state: AppData): UserProfile {
  const base = demoProfiles.find((entry) => entry.id === currentProfileId) ?? demoProfiles[0]
  return { ...base, xp: state.profile.xp, reputation: state.profile.reputation }
}

export function deletedSkillCount(state: AppData): number {
  return Object.values(state.overrides).filter((override) => override.deleted).length
}
