import { currentProfileId, demoProfiles, demoSkills } from '@/data/demo'
import { demoReviews } from '@/data/reviews'
import { writeTimestampedBackup } from '@/lib/backup'
import { isValidIsoDate, todayIsoDate } from '@/lib/date'
import { categoryOrder, levelKeys } from '@/lib/taxonomy'
import { isValidReview, MAX_LOCAL_REVIEWS, allReviews } from '@/lib/reviews'
import type { CategoryId, LocalizedText, Review, Skill, SkillLevel, UserProfile } from '@/types/domain'
import { APP_DATA_KEY } from './keys'

export { APP_DATA_KEY }
export const APP_DATA_BACKUP_PREFIX = `${APP_DATA_KEY}:backup:`
export const APP_DATA_RECOVERY_KEY = `${APP_DATA_KEY}:recovery`
export const SCHEMA_VERSION = 1 as const

/** Import limits are shared by validation and the Settings file picker. */
export const MAX_LOCAL_SKILLS = 50
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024
export const MAX_SKILL_CONTENT = 200_000
export const MAX_TEXT_LENGTH = 2_000
export const MAX_TAG_LENGTH = 120
export const MAX_TAGS = 20
export const MAX_REQUIREMENTS = 20
export const MAX_ID_LENGTH = 200

/** Snapshot the current workspace before a confirmed destructive import. */
export function backupAppData(storage: Storage | undefined, data: AppData): string | null {
  return writeTimestampedBackup(storage, APP_DATA_BACKUP_PREFIX, data)
}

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
 * Persisted workspaces predate strict date validation. Preserve the skill but
 * replace an unusable `updatedAt` with today's date so it can render safely.
 */
function repairLocalSkillDate(value: unknown): unknown {
  if (!isRecord(value) || isValidIsoDate(value.updatedAt)) return value
  return { ...value, updatedAt: todayIsoDate() }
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
    ? parsed.localSkills
        .map(repairLocalSkillDate)
        .filter(isImportableLocalSkill)
        .slice(0, MAX_LOCAL_SKILLS)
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

export type AppDataLoadStatus = 'ok' | 'empty' | 'corrupt' | 'version'

export interface AppDataLoadResult {
  readonly data: AppData
  readonly status: AppDataLoadStatus
  /** Raw stored payload, preserved when parsing failed. */
  readonly raw: string | null
}

/**
 * Minimal structural check for a stored payload. `parseAppData` is forgiving
 * by design; this distinguishes "old but usable" from "truncated or malformed"
 * so a broken payload is preserved instead of overwritten by defaults.
 */
function hasWorkspaceShape(value: Record<string, unknown>): boolean {
  const profile = value.profile
  const library = value.library
  if (!isRecord(profile) || !isRecord(library)) return false
  if (typeof profile.xp !== 'number' || !Number.isFinite(profile.xp)) return false
  if (typeof profile.reputation !== 'number' || !Number.isFinite(profile.reputation)) {
    return false
  }
  if (!isStringList(library.saved) || !isStringList(library.favorites)) return false
  if (!isRecord(library.progress)) return false
  if (!Array.isArray(value.localSkills) && value.localSkills !== undefined) return false
  if (!Array.isArray(value.reviews) && value.reviews !== undefined) return false
  if (value.overrides !== undefined && !isRecord(value.overrides)) return false
  if (value.reviewHelpfulIds !== undefined && !isStringList(value.reviewHelpfulIds)) {
    return false
  }
  return true
}

/**
 * Load the workspace and report why it fell back to defaults. A corrupt or
 * unsupported payload must not be overwritten silently on the next render.
 */
export function loadAppDataResult(
  storage?: Pick<Storage, 'getItem'>,
): AppDataLoadResult {
  if (!storage) return { data: createDefaultData(), status: 'empty', raw: null }

  let raw: string | null = null
  try {
    raw = storage.getItem(APP_DATA_KEY)
  } catch {
    return { data: createDefaultData(), status: 'corrupt', raw: null }
  }

  if (!raw) return { data: createDefaultData(), status: 'empty', raw: null }

  const data = parseAppData(raw)

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return { data, status: 'corrupt', raw }
    if (parsed.schemaVersion !== SCHEMA_VERSION) return { data, status: 'version', raw }
    if (!hasWorkspaceShape(parsed)) return { data, status: 'corrupt', raw }
    return { data, status: 'ok', raw }
  } catch {
    return { data, status: 'corrupt', raw }
  }
}

/** Keep an unreadable payload under a dedicated key before defaults replace it. */
export function preserveAppDataRecovery(
  storage: Pick<Storage, 'setItem'> | undefined,
  raw: string | null,
): boolean {
  if (!storage || !raw) return false
  try {
    storage.setItem(APP_DATA_RECOVERY_KEY, raw)
    return true
  } catch {
    return false
  }
}

export function loadAppData(storage?: Pick<Storage, 'getItem'>): AppData {
  return loadAppDataResult(storage).data
}

/** Pretty-printed JSON for a portable, human-readable workspace export. */
export function exportAppData(data: AppData): string {
  return JSON.stringify(data, null, 2)
}

export type AppDataImportError = 'empty' | 'json' | 'version' | 'shape' | 'size' | 'limits'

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
  if (!isValidIsoDate(value.updatedAt)) return false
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

function isBoundedText(value: unknown, max = MAX_TEXT_LENGTH): value is string {
  return typeof value === 'string' && value.length <= max
}

function isNonEmptyBounded(value: unknown, max = MAX_ID_LENGTH): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= max
}

function isStrictLocalized(value: unknown): value is LocalizedText {
  if (!isRecord(value)) return false
  return isBoundedText(value.en) && isBoundedText(value.ar)
}

function isStrictStringList(
  value: unknown,
  maxItems: number,
  maxLength = MAX_TAG_LENGTH,
): value is string[] {
  return (
    Array.isArray(value) &&
    value.length <= maxItems &&
    value.every((entry) => typeof entry === 'string' && entry.length <= maxLength)
  )
}

function hasDuplicates(values: readonly string[]): boolean {
  return new Set(values).size !== values.length
}

function isStrictPatch(value: unknown): value is SkillPatch {
  if (!isRecord(value)) return false
  const allowed = new Set(['name', 'tagline', 'description', 'category', 'level'])
  if (Object.keys(value).some((key) => !allowed.has(key))) return false

  for (const key of ['name', 'tagline', 'description'] as const) {
    const text = value[key]
    if (text === undefined) continue
    if (!isRecord(text)) return false
    const locales = Object.keys(text)
    if (locales.length === 0 || locales.some((locale) => locale !== 'en' && locale !== 'ar')) {
      return false
    }
    if (!Object.values(text).every((entry) => isBoundedText(entry))) return false
  }

  if (value.category !== undefined && !categoryValue(value.category)) return false
  if (value.level !== undefined && !levelValue(value.level)) return false
  return true
}

function isStrictOverride(value: unknown): value is SkillOverride {
  if (!isRecord(value)) return false
  const allowed = new Set(['patch', 'deleted'])
  if (Object.keys(value).some((key) => !allowed.has(key))) return false
  return typeof value.deleted === 'boolean' && isStrictPatch(value.patch)
}

function isStrictLocalSkill(value: unknown, profileIds: ReadonlySet<string>): value is Skill {
  if (!isRecord(value)) return false

  const strings = ['id', 'slug', 'version', 'authorId', 'install', 'updatedAt'] as const
  if (!strings.every((key) => isNonEmptyBounded(value[key]))) return false
  if (!isValidIsoDate(value.updatedAt)) return false
  if (!isBoundedText(value.content, MAX_SKILL_CONTENT)) return false
  if (
    !isStrictLocalized(value.name) ||
    !isStrictLocalized(value.tagline) ||
    !isStrictLocalized(value.description)
  ) {
    return false
  }
  if (!categoryValue(value.category) || !levelValue(value.level)) return false
  if (!isStrictStringList(value.tags, MAX_TAGS)) return false
  if (!isStrictStringList(value.compatibility, MAX_TAGS)) return false
  if (
    !Array.isArray(value.requirements) ||
    value.requirements.length > MAX_REQUIREMENTS ||
    !value.requirements.every((entry) => isStrictLocalized(entry))
  ) {
    return false
  }

  const rating = value.rating
  const reviewCount = value.reviewCount
  const usageCount = value.usageCount
  const progress = value.progress
  if (
    typeof rating !== 'number' ||
    !Number.isFinite(rating) ||
    typeof reviewCount !== 'number' ||
    !Number.isFinite(reviewCount) ||
    typeof usageCount !== 'number' ||
    !Number.isFinite(usageCount) ||
    typeof progress !== 'number' ||
    !Number.isFinite(progress)
  ) {
    return false
  }
  if (rating < 0 || rating > 5) return false
  if (reviewCount < 0 || usageCount < 0) return false
  if (progress < 0 || progress > 100) return false

  const booleans = ['verified', 'featured', 'trending', 'isDemo'] as const
  if (!booleans.every((key) => typeof value[key] === 'boolean')) return false

  const authorId = value.authorId
  return isNonEmptyBounded(authorId) && profileIds.has(authorId)
}

function isStrictReview(value: unknown): value is Review {
  if (!isRecord(value)) return false
  if (
    !isNonEmptyBounded(value.id) ||
    !isNonEmptyBounded(value.skillId) ||
    !isNonEmptyBounded(value.authorId)
  ) {
    return false
  }
  const body = value.body
  if (!isStrictLocalized(body)) return false
  if (body.en.trim().length === 0 || body.ar.trim().length === 0) return false
  const rating = value.rating
  const helpfulCount = value.helpfulCount
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return false
  }
  if (typeof helpfulCount !== 'number' || !Number.isInteger(helpfulCount) || helpfulCount < 0) {
    return false
  }
  return isValidIsoDate(value.createdAt)
}

function byteLength(value: string): number {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(value).byteLength
  return value.length
}

/**
 * Validate an imported workspace file before it replaces live state.
 * Unlike the forgiving localStorage restore path, import fails loudly on a
 * corrupt file and never partially applies it. Every accepted field must be
 * preserved exactly by `parseAppData`; otherwise the import is rejected.
 */
export function validateAppDataImport(raw: string | null): AppDataImportResult {
  if (!raw || raw.trim().length === 0) return { ok: false, reason: 'empty' }
  if (byteLength(raw) > MAX_IMPORT_BYTES) return { ok: false, reason: 'size' }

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
  if (
    typeof profile.xp !== 'number' ||
    !Number.isFinite(profile.xp) ||
    profile.xp < 0 ||
    typeof profile.reputation !== 'number' ||
    !Number.isFinite(profile.reputation) ||
    profile.reputation < 0
  ) {
    return { ok: false, reason: 'shape' }
  }

  const localSkills = parsed.localSkills ?? []
  if (!Array.isArray(localSkills)) return { ok: false, reason: 'shape' }
  if (localSkills.length > MAX_LOCAL_SKILLS) return { ok: false, reason: 'limits' }

  const profileIds = new Set(demoProfiles.map((entry) => entry.id))
  if (!localSkills.every((value) => isStrictLocalSkill(value, profileIds))) {
    return { ok: false, reason: 'shape' }
  }

  const localIds = localSkills.map((skill) => skill.id)
  if (hasDuplicates(localIds)) return { ok: false, reason: 'shape' }
  const demoIds = new Set(demoSkills.map((skill) => skill.id))
  if (localIds.some((id) => demoIds.has(id))) return { ok: false, reason: 'shape' }

  const saved = library.saved
  const favorites = library.favorites
  if (!isStringList(saved) || !isStringList(favorites)) {
    return { ok: false, reason: 'shape' }
  }
  if (hasDuplicates(saved) || hasDuplicates(favorites)) {
    return { ok: false, reason: 'shape' }
  }
  const progress = library.progress
  if (!isRecord(progress)) return { ok: false, reason: 'shape' }

  const ids = knownSkillIds(localSkills)
  if (saved.some((id) => !ids.has(id)) || favorites.some((id) => !ids.has(id))) {
    return { ok: false, reason: 'shape' }
  }
  for (const [id, value] of Object.entries(progress)) {
    if (!ids.has(id) || typeof value !== 'number' || !Number.isFinite(value)) {
      return { ok: false, reason: 'shape' }
    }
    if (value < 0 || value > 100) return { ok: false, reason: 'shape' }
  }

  if (parsed.overrides !== undefined) {
    if (!isRecord(parsed.overrides)) return { ok: false, reason: 'shape' }
    for (const [id, value] of Object.entries(parsed.overrides)) {
      if (!ids.has(id) || !isStrictOverride(value)) return { ok: false, reason: 'shape' }
    }
  }

  const reviews = parsed.reviews ?? []
  if (!Array.isArray(reviews)) return { ok: false, reason: 'shape' }
  if (reviews.length > MAX_LOCAL_REVIEWS) return { ok: false, reason: 'limits' }
  if (!reviews.every(isStrictReview)) return { ok: false, reason: 'shape' }

  const reviewIds: string[] = []
  const authorSkillKeys: string[] = []
  const demoReviewIds = new Set(demoReviews.map((review) => review.id))
  for (const review of reviews) {
    if (!ids.has(review.skillId) || !profileIds.has(review.authorId)) {
      return { ok: false, reason: 'shape' }
    }
    if (demoReviewIds.has(review.id)) return { ok: false, reason: 'shape' }
    reviewIds.push(review.id)
    authorSkillKeys.push(`${review.authorId}\u0000${review.skillId}`)
  }
  if (hasDuplicates(reviewIds) || hasDuplicates(authorSkillKeys)) {
    return { ok: false, reason: 'shape' }
  }

  if (parsed.reviewHelpfulIds !== undefined) {
    if (!isStringList(parsed.reviewHelpfulIds)) return { ok: false, reason: 'shape' }
    if (hasDuplicates(parsed.reviewHelpfulIds)) return { ok: false, reason: 'shape' }
    const knownReviewIds = new Set([...demoReviewIds, ...reviewIds])
    if (parsed.reviewHelpfulIds.some((id) => !knownReviewIds.has(id))) {
      return { ok: false, reason: 'shape' }
    }
  }

  return { ok: true, data: parseAppData(raw) }
}

export function saveAppData(
  storage: Pick<Storage, 'setItem'> | undefined,
  data: AppData,
): boolean {
  if (!storage) return false
  try {
    storage.setItem(APP_DATA_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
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

/**
 * Reviews whose skill is still visible. A deleted skill must disappear from
 * Community and Analytics immediately; keeping its reviews would expose content
 * the user believes is gone and would inflate review metrics.
 */
function visibleSkillIds(state: AppData): Set<string> {
  return new Set(resolveSkills(state).map((skill) => skill.id))
}

export function resolveReviews(state: AppData): Review[] {
  const visibleIds = visibleSkillIds(state)
  return allReviews(state.reviews).filter((review) => visibleIds.has(review.skillId))
}

/** Local-only reviews for metrics that must not count hidden skills. */
export function resolveLocalReviews(state: AppData): Review[] {
  const visibleIds = visibleSkillIds(state)
  return state.reviews.filter((review) => visibleIds.has(review.skillId))
}

export function resolveProfile(state: AppData): UserProfile {
  const base = demoProfiles.find((entry) => entry.id === currentProfileId) ?? demoProfiles[0]
  // Keep the summary card coherent with Profile/Analytics: count only skills
  // that are actually visible in this workspace (including local publishes).
  const publishedSkills = resolveSkills(state).filter((skill) => skill.authorId === base.id).length
  return { ...base, xp: state.profile.xp, reputation: state.profile.reputation, publishedSkills }
}

export function deletedSkillCount(state: AppData): number {
  return Object.values(state.overrides).filter((override) => override.deleted).length
}
