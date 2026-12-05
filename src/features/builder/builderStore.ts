import { writeTimestampedBackup } from '@/lib/backup'
import { STORAGE_PREFIX } from '@/lib/env'
import { categoryOrder, levelKeys } from '@/lib/taxonomy'
import type { CategoryId, LocalizedText, Skill, SkillLevel } from '@/types/domain'

export const BUILDER_KEY = `${STORAGE_PREFIX}builder:workspace`
export const BUILDER_BACKUP_PREFIX = `${BUILDER_KEY}:backup:`
export const BUILDER_RECOVERY_KEY = `${BUILDER_KEY}:recovery`
export const BUILDER_SCHEMA_VERSION = 1 as const
export const MAX_BUILDER_IMPORT_BYTES = 5 * 1024 * 1024
export const MAX_BUILDER_SKILLS = 50
export const MAX_BUILDER_FILES = 20
export const MAX_FILE_CONTENT = 200_000

/** Snapshot the current drafts before a confirmed destructive import. */
export function backupBuilderWorkspace(
  storage: Storage | undefined,
  workspace: BuilderWorkspace,
): string | null {
  return writeTimestampedBackup(storage, BUILDER_BACKUP_PREFIX, workspace)
}

export interface BuilderMeta {
  readonly name: LocalizedText
  readonly tagline: LocalizedText
  readonly description: LocalizedText
  readonly category: CategoryId
  readonly level: SkillLevel
  readonly version: string
  readonly slug: string
  readonly tags: readonly string[]
  readonly compatibility: readonly string[]
}

export interface BuilderFile {
  readonly id: string
  readonly name: string
  readonly content: string
  readonly updatedAt: string
}

/** A skill project: a folder in the Explorer with one or more Markdown files. */
export interface BuilderSkill {
  readonly id: string
  readonly meta: BuilderMeta
  readonly files: readonly BuilderFile[]
  readonly activeFileId: string
  readonly updatedAt: string
}

export interface BuilderWorkspace {
  readonly schemaVersion: typeof BUILDER_SCHEMA_VERSION
  readonly skills: readonly BuilderSkill[]
  readonly activeSkillId: string | null
}

export const SKILL_FILE = 'SKILL.md'

function isoNow(): string {
  return new Date().toISOString()
}

function uniqueId(base: string, taken: ReadonlySet<string>): string {
  if (!taken.has(base)) return base
  let index = 2
  while (taken.has(`${base}-${index}`)) index += 1
  return `${base}-${index}`
}

function allSkillIds(workspace: BuilderWorkspace): Set<string> {
  return new Set(workspace.skills.map((skill) => skill.id))
}

function allFileIds(workspace: BuilderWorkspace): Set<string> {
  return new Set(workspace.skills.flatMap((skill) => skill.files.map((file) => file.id)))
}

/** Latin slug for URLs and exports; non-Latin names fall back to `skill`. */
export function slugify(value: string): string {
  const base = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return base || 'skill'
}

function uniqueSlug(workspace: BuilderWorkspace, base: string): string {
  const taken = new Set(workspace.skills.map((skill) => skill.meta.slug))
  if (!taken.has(base)) return base
  let index = 2
  while (taken.has(`${base}-${index}`)) index += 1
  return `${base}-${index}`
}

function skillTemplate(name: string): string {
  return `# ${name}

One-line promise of this skill.

## When to use

- A concrete situation where this skill helps.
- A failure mode the skill prevents.

## Workflow

1. Inspect the input and the success criteria.
2. Apply the method step by step.
3. Check the output before returning it.

## Output

What the skill produces — and what it will not guess.
`
}

function defaultMeta(name: string, slug: string): BuilderMeta {
  return {
    name: { en: name, ar: '' },
    tagline: { en: 'A local skill draft ready to refine.', ar: 'مسودة مهارة محلية جاهزة للتحسين.' },
    description: {
      en: 'Describe what this skill does, when to use it and what it should refuse to do.',
      ar: 'صف ما تفعله هذه المهارة ومتى تُستخدم وما يجب أن ترفض فعله.',
    },
    category: 'prompt',
    level: 'beginner',
    version: '0.1.0',
    slug,
    tags: [],
    compatibility: [],
  }
}

function fileRecord(id: string, name: string, content: string): BuilderFile {
  return { id, name, content, updatedAt: isoNow() }
}

/** First-run workspace: one editable draft, not yet in My Skills. */
export function createDefaultWorkspace(): BuilderWorkspace {
  const skillId = 'skill-my-first-skill'
  const file = fileRecord('file-my-first-skill-md', SKILL_FILE, skillTemplate('My First Skill'))
  return {
    schemaVersion: BUILDER_SCHEMA_VERSION,
    skills: [
      {
        id: skillId,
        meta: defaultMeta('My First Skill', 'my-first-skill'),
        files: [file],
        activeFileId: file.id,
        updatedAt: isoNow(),
      },
    ],
    activeSkillId: skillId,
  }
}

export function createSkill(workspace: BuilderWorkspace, rawName: string): BuilderWorkspace {
  const name = rawName.trim() || 'Untitled skill'
  const slug = uniqueSlug(workspace, slugify(name))
  const id = uniqueId(`skill-${slug}`, allSkillIds(workspace))
  const file = fileRecord(uniqueId(`${id}-skill-md`, allFileIds(workspace)), SKILL_FILE, skillTemplate(name))
  const skill: BuilderSkill = {
    id,
    meta: defaultMeta(name, slug),
    files: [file],
    activeFileId: file.id,
    updatedAt: isoNow(),
  }
  return {
    ...workspace,
    skills: [skill, ...workspace.skills].slice(0, MAX_BUILDER_SKILLS),
    activeSkillId: skill.id,
  }
}

export function duplicateSkill(workspace: BuilderWorkspace, skillId: string): BuilderWorkspace {
  const source = workspace.skills.find((skill) => skill.id === skillId)
  if (!source) return workspace

  const copyName = {
    en: `${source.meta.name.en || 'Untitled skill'} (copy)`,
    ar: source.meta.name.ar ? `${source.meta.name.ar} (نسخة)` : '',
  }
  const slug = uniqueSlug(workspace, slugify(copyName.en))
  const id = uniqueId(`skill-${slug}`, allSkillIds(workspace))
  const fileIds = allFileIds(workspace)
  const files = source.files.map((file, index) => {
    const nextId = uniqueId(`${id}-${slugify(file.name) || `file-${index + 1}`}`, fileIds)
    fileIds.add(nextId)
    return fileRecord(nextId, file.name, file.content)
  })
  const copy: BuilderSkill = {
    id,
    meta: { ...source.meta, name: copyName, slug },
    files,
    activeFileId: files[0]?.id ?? '',
    updatedAt: isoNow(),
  }
  return {
    ...workspace,
    skills: [copy, ...workspace.skills].slice(0, MAX_BUILDER_SKILLS),
    activeSkillId: copy.id,
  }
}

export function deleteSkill(workspace: BuilderWorkspace, skillId: string): BuilderWorkspace {
  const skills = workspace.skills.filter((skill) => skill.id !== skillId)
  const activeSkillId =
    workspace.activeSkillId === skillId ? (skills[0]?.id ?? null) : workspace.activeSkillId
  return { ...workspace, skills, activeSkillId }
}

export function selectSkill(workspace: BuilderWorkspace, skillId: string): BuilderWorkspace {
  if (!workspace.skills.some((skill) => skill.id === skillId)) return workspace
  return { ...workspace, activeSkillId: skillId }
}

export function selectFile(
  workspace: BuilderWorkspace,
  skillId: string,
  fileId: string,
): BuilderWorkspace {
  const skill = workspace.skills.find((entry) => entry.id === skillId)
  if (!skill?.files.some((file) => file.id === fileId)) return workspace
  return {
    ...workspace,
    activeSkillId: skillId,
    skills: workspace.skills.map((entry) =>
      entry.id === skillId ? { ...entry, activeFileId: fileId } : entry,
    ),
  }
}

/** Sanitize a file name while keeping Unicode letters (Arabic names work). */
export function normalizeFileName(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 64)
  if (!cleaned) return null
  if (/\.[a-z0-9]+$/i.test(cleaned)) return cleaned
  return `${cleaned}.md`
}

function uniqueFileName(files: readonly BuilderFile[], name: string, ignoreId?: string): string {
  const taken = new Set(
    files.filter((file) => file.id !== ignoreId).map((file) => file.name.toLowerCase()),
  )
  if (!taken.has(name.toLowerCase())) return name
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ''
  let index = 2
  while (taken.has(`${base}-${index}${extension}`.toLowerCase())) index += 1
  return `${base}-${index}${extension}`
}

export function createFile(
  workspace: BuilderWorkspace,
  skillId: string,
  rawName: string,
): BuilderWorkspace {
  const skill = workspace.skills.find((entry) => entry.id === skillId)
  const normalized = normalizeFileName(rawName)
  if (!skill || !normalized || skill.files.length >= MAX_BUILDER_FILES) return workspace

  const name = uniqueFileName(skill.files, normalized)
  const id = uniqueId(
    `${skill.id}-${slugify(name.replace(/\.[^.]+$/, '')) || 'file'}`,
    allFileIds(workspace),
  )
  const file = fileRecord(id, name, `# ${name.replace(/\.[^.]+$/, '')}\n\nNotes for this skill.\n`)
  return {
    ...workspace,
    skills: workspace.skills.map((entry) =>
      entry.id === skillId
        ? { ...entry, files: [...entry.files, file], activeFileId: file.id, updatedAt: isoNow() }
        : entry,
    ),
  }
}

export function renameFile(
  workspace: BuilderWorkspace,
  skillId: string,
  fileId: string,
  rawName: string,
): BuilderWorkspace {
  const skill = workspace.skills.find((entry) => entry.id === skillId)
  const file = skill?.files.find((entry) => entry.id === fileId)
  const normalized = normalizeFileName(rawName)
  if (!skill || !file || !normalized) return workspace
  // SKILL.md is the publish contract and cannot be renamed or removed.
  if (file.name === SKILL_FILE) return workspace

  const name = uniqueFileName(skill.files, normalized, fileId)
  return {
    ...workspace,
    skills: workspace.skills.map((entry) =>
      entry.id === skillId
        ? {
            ...entry,
            updatedAt: isoNow(),
            files: entry.files.map((item) =>
              item.id === fileId ? { ...item, name, updatedAt: isoNow() } : item,
            ),
          }
        : entry,
    ),
  }
}

export function duplicateFile(
  workspace: BuilderWorkspace,
  skillId: string,
  fileId: string,
): BuilderWorkspace {
  const skill = workspace.skills.find((entry) => entry.id === skillId)
  const file = skill?.files.find((entry) => entry.id === fileId)
  if (!skill || !file || skill.files.length >= MAX_BUILDER_FILES) return workspace

  const dot = file.name.lastIndexOf('.')
  const base = dot > 0 ? file.name.slice(0, dot) : file.name
  const extension = dot > 0 ? file.name.slice(dot) : ''
  const name = uniqueFileName(skill.files, `${base}-copy${extension}`)
  const id = uniqueId(
    `${skill.id}-${slugify(name.replace(/\.[^.]+$/, '')) || 'file'}`,
    allFileIds(workspace),
  )
  const copy = fileRecord(id, name, file.content)
  return {
    ...workspace,
    skills: workspace.skills.map((entry) =>
      entry.id === skillId
        ? { ...entry, files: [...entry.files, copy], activeFileId: copy.id, updatedAt: isoNow() }
        : entry,
    ),
  }
}

export function deleteFile(
  workspace: BuilderWorkspace,
  skillId: string,
  fileId: string,
): BuilderWorkspace {
  const skill = workspace.skills.find((entry) => entry.id === skillId)
  const file = skill?.files.find((entry) => entry.id === fileId)
  if (!skill || !file) return workspace
  if (file.name === SKILL_FILE || skill.files.length <= 1) return workspace

  const files = skill.files.filter((entry) => entry.id !== fileId)
  const activeFileId = skill.activeFileId === fileId ? (files[0]?.id ?? '') : skill.activeFileId
  return {
    ...workspace,
    skills: workspace.skills.map((entry) =>
      entry.id === skillId ? { ...entry, files, activeFileId, updatedAt: isoNow() } : entry,
    ),
  }
}

export function updateFileContent(
  workspace: BuilderWorkspace,
  skillId: string,
  fileId: string,
  content: string,
): BuilderWorkspace {
  const safe = content.slice(0, MAX_FILE_CONTENT)
  return {
    ...workspace,
    skills: workspace.skills.map((skill) => {
      if (skill.id !== skillId || !skill.files.some((file) => file.id === fileId)) return skill
      return {
        ...skill,
        updatedAt: isoNow(),
        files: skill.files.map((file) =>
          file.id === fileId ? { ...file, content: safe, updatedAt: isoNow() } : file,
        ),
      }
    }),
  }
}

export function updateSkillMeta(
  workspace: BuilderWorkspace,
  skillId: string,
  patch: Partial<BuilderMeta>,
): BuilderWorkspace {
  return {
    ...workspace,
    skills: workspace.skills.map((skill) =>
      skill.id === skillId ? { ...skill, meta: { ...skill.meta, ...patch }, updatedAt: isoNow() } : skill,
    ),
  }
}

export function primaryFile(skill: BuilderSkill): BuilderFile | undefined {
  return skill.files.find((file) => file.name === SKILL_FILE) ?? skill.files[0]
}

export function publishedSkillId(builderSkillId: string): string {
  return `local-${builderSkillId}`
}

/** Convert a builder project into a Skill shown in Marketplace and My Skills. */
export function builderSkillToSkill(skill: BuilderSkill, authorId: string): Skill {
  const file = primaryFile(skill)
  const fallback = skill.meta.name.en || 'Untitled skill'
  return {
    id: publishedSkillId(skill.id),
    slug: slugify(skill.meta.slug || skill.meta.name.en),
    name: { en: fallback, ar: skill.meta.name.ar || fallback },
    tagline: {
      en: skill.meta.tagline.en || 'A local skill built in the workspace.',
      ar: skill.meta.tagline.ar || 'مهارة محلية بُنيت داخل مساحة العمل.',
    },
    description: {
      en: skill.meta.description.en || 'A local skill built in the workspace.',
      ar: skill.meta.description.ar || 'مهارة محلية بُنيت داخل مساحة العمل.',
    },
    category: skill.meta.category,
    version: skill.meta.version || '0.1.0',
    authorId,
    tags: skill.meta.tags,
    rating: 0,
    reviewCount: 0,
    usageCount: 0,
    level: skill.meta.level,
    verified: false,
    featured: false,
    trending: false,
    compatibility: skill.meta.compatibility,
    requirements: [],
    install: `/skills/${slugify(skill.meta.slug || skill.meta.name.en)}`,
    content: file?.content ?? '',
    updatedAt: skill.updatedAt.slice(0, 10),
    isDemo: false,
    ownedByUser: true,
    progress: 0,
  }
}

/** True when the builder draft matches the published local skill. */
export function isPublishedEqual(skill: BuilderSkill, published: Skill | undefined): boolean {
  if (!published) return false
  const draft = builderSkillToSkill(skill, published.authorId)
  return (
    draft.content === published.content &&
    draft.name.en === published.name.en &&
    draft.name.ar === published.name.ar &&
    draft.tagline.en === published.tagline.en &&
    draft.tagline.ar === published.tagline.ar &&
    draft.description.en === published.description.en &&
    draft.description.ar === published.description.ar &&
    draft.category === published.category &&
    draft.level === published.level &&
    draft.version === published.version &&
    draft.slug === published.slug &&
    draft.tags.join('\u0000') === published.tags.join('\u0000') &&
    draft.compatibility.join('\u0000') === published.compatibility.join('\u0000')
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function localized(value: unknown): LocalizedText | null {
  if (!isRecord(value)) return null
  const en = text(value.en)
  const ar = text(value.ar)
  return en === null || ar === null ? null : { en, ar }
}

function stringList(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null
  if (!value.every((entry) => typeof entry === 'string')) return null
  return value.map((entry) => entry as string)
}

function parseFile(value: unknown): BuilderFile | null {
  if (!isRecord(value)) return null
  const id = text(value.id)
  const name = text(value.name)
  const content = text(value.content)
  const updatedAt = text(value.updatedAt)
  if (!id || !name || content === null || !updatedAt) return null
  if (content.length > MAX_FILE_CONTENT) return null
  return { id, name, content, updatedAt }
}

function parseSkill(value: unknown): BuilderSkill | null {
  if (!isRecord(value)) return null
  const id = text(value.id)
  const updatedAt = text(value.updatedAt)
  if (!id || !updatedAt || !isRecord(value.meta)) return null

  const name = localized(value.meta.name)
  const tagline = localized(value.meta.tagline)
  const description = localized(value.meta.description)
  const category = text(value.meta.category)
  const level = text(value.meta.level)
  const version = text(value.meta.version)
  const slug = text(value.meta.slug)
  const tags = stringList(value.meta.tags)
  const compatibility = stringList(value.meta.compatibility)
  if (!name || !tagline || !description || !category || !level || !version || !slug) return null
  if (!tags || !compatibility) return null
  if (!(categoryOrder as readonly string[]).includes(category)) return null
  if (!Object.hasOwn(levelKeys, level)) return null

  if (!Array.isArray(value.files) || value.files.length === 0) return null
  if (value.files.length > MAX_BUILDER_FILES) return null
  const files = value.files.map(parseFile)
  if (files.some((file): file is null => file === null)) return null
  const parsedFiles = files as BuilderFile[]
  if (new Set(parsedFiles.map((file) => file.id)).size !== parsedFiles.length) return null

  const activeFileId = text(value.activeFileId)
  if (!activeFileId || !parsedFiles.some((file) => file.id === activeFileId)) return null

  return {
    id,
    meta: {
      name,
      tagline,
      description,
      category: category as CategoryId,
      level: level as SkillLevel,
      version,
      slug,
      tags,
      compatibility,
    },
    files: parsedFiles,
    activeFileId,
    updatedAt,
  }
}

/** Strict validation used by both localStorage restore and JSON import. */
export function parseBuilderWorkspace(input: string | unknown): BuilderWorkspace | null {
  let value: unknown = input
  if (typeof input === 'string') {
    try {
      value = JSON.parse(input)
    } catch {
      return null
    }
  }

  if (!isRecord(value) || value.schemaVersion !== BUILDER_SCHEMA_VERSION) return null
  if (!Array.isArray(value.skills) || value.skills.length > MAX_BUILDER_SKILLS) return null

  const skills = value.skills.map(parseSkill)
  if (skills.some((skill): skill is null => skill === null)) return null
  const parsedSkills = skills as BuilderSkill[]
  if (new Set(parsedSkills.map((skill) => skill.id)).size !== parsedSkills.length) return null

  const rawActiveSkillId = value.activeSkillId
  if (rawActiveSkillId !== null && typeof rawActiveSkillId !== 'string') return null
  if (
    typeof rawActiveSkillId === 'string' &&
    !parsedSkills.some((skill) => skill.id === rawActiveSkillId)
  ) {
    return null
  }

  return {
    schemaVersion: BUILDER_SCHEMA_VERSION,
    skills: parsedSkills,
    activeSkillId: rawActiveSkillId ?? parsedSkills[0]?.id ?? null,
  }
}

export function exportWorkspace(workspace: BuilderWorkspace): string {
  return JSON.stringify(workspace, null, 2)
}

export type BuilderLoadStatus = 'ok' | 'empty' | 'corrupt' | 'version'

export interface BuilderLoadResult {
  readonly workspace: BuilderWorkspace
  readonly status: BuilderLoadStatus
  readonly raw: string | null
}

/**
 * Load Builder drafts and report why defaults were used. Corrupt drafts are
 * preserved instead of being overwritten on the next autosave.
 */
export function loadBuilderWorkspaceResult(
  storage?: Pick<Storage, 'getItem'>,
): BuilderLoadResult {
  if (!storage) return { workspace: createDefaultWorkspace(), status: 'empty', raw: null }

  let raw: string | null = null
  try {
    raw = storage.getItem(BUILDER_KEY)
  } catch {
    return { workspace: createDefaultWorkspace(), status: 'corrupt', raw: null }
  }

  if (!raw) return { workspace: createDefaultWorkspace(), status: 'empty', raw: null }

  const parsed = parseBuilderWorkspace(raw)
  if (parsed) return { workspace: parsed, status: 'ok', raw }

  try {
    const value: unknown = JSON.parse(raw)
    if (isRecord(value) && value.schemaVersion !== BUILDER_SCHEMA_VERSION) {
      return { workspace: createDefaultWorkspace(), status: 'version', raw }
    }
  } catch {
    /* fall through to corrupt */
  }

  return { workspace: createDefaultWorkspace(), status: 'corrupt', raw }
}

export function preserveBuilderRecovery(
  storage: Pick<Storage, 'setItem'> | undefined,
  raw: string | null,
): boolean {
  if (!storage || !raw) return false
  try {
    storage.setItem(BUILDER_RECOVERY_KEY, raw)
    return true
  } catch {
    return false
  }
}

export function loadBuilderWorkspace(
  storage?: Pick<Storage, 'getItem'>,
): BuilderWorkspace {
  return loadBuilderWorkspaceResult(storage).workspace
}

export function saveBuilderWorkspace(
  storage: Pick<Storage, 'setItem'> | undefined,
  workspace: BuilderWorkspace,
): boolean {
  if (!storage) return false
  try {
    storage.setItem(BUILDER_KEY, JSON.stringify(workspace))
    return true
  } catch {
    return false
  }
}
