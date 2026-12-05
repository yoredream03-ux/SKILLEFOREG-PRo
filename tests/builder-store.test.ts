import { describe, expect, it } from 'vitest'
import {
  MAX_FILE_CONTENT,
  SKILL_FILE,
  builderSkillToSkill,
  createDefaultWorkspace,
  createFile,
  createSkill,
  deleteFile,
  deleteSkill,
  duplicateFile,
  duplicateSkill,
  exportWorkspace,
  isPublishedEqual,
  parseBuilderWorkspace,
  publishedSkillId,
  renameFile,
  updateFileContent,
  updateSkillMeta,
} from '@/features/builder/builderStore'

describe('builder workspace', () => {
  it('starts with one editable SKILL.md draft', () => {
    const workspace = createDefaultWorkspace()
    expect(workspace.skills).toHaveLength(1)
    expect(workspace.activeSkillId).toBe(workspace.skills[0].id)
    expect(workspace.skills[0].files).toHaveLength(1)
    expect(workspace.skills[0].files[0].name).toBe(SKILL_FILE)
    expect(workspace.skills[0].files[0].content).toContain('# My First Skill')
  })

  it('creates, duplicates and deletes skill folders with unique slugs', () => {
    let workspace = createDefaultWorkspace()
    workspace = createSkill(workspace, 'Research Synthesizer')
    workspace = createSkill(workspace, 'Research Synthesizer')

    expect(workspace.skills).toHaveLength(3)
    expect(workspace.skills[0].meta.slug).toBe('research-synthesizer-2')
    expect(workspace.activeSkillId).toBe(workspace.skills[0].id)

    const sourceId = workspace.activeSkillId
    workspace = duplicateSkill(workspace, sourceId!)
    expect(workspace.skills).toHaveLength(4)
    expect(workspace.skills[0].meta.name.en).toContain('(copy)')
    expect(workspace.skills[0].files[0].content).toBe(
      workspace.skills.find((skill) => skill.id === sourceId)?.files[0].content,
    )

    workspace = deleteSkill(workspace, workspace.skills[0].id)
    expect(workspace.skills).toHaveLength(3)
  })

  it('creates, renames, duplicates and deletes extra files', () => {
    let workspace = createDefaultWorkspace()
    const skillId = workspace.activeSkillId!

    workspace = createFile(workspace, skillId, 'Research Notes')
    let skill = workspace.skills.find((entry) => entry.id === skillId)!
    expect(skill.files).toHaveLength(2)
    const notesId = skill.activeFileId
    expect(skill.files.find((file) => file.id === notesId)?.name).toBe('Research-Notes.md')

    workspace = renameFile(workspace, skillId, notesId, 'outline.md')
    skill = workspace.skills.find((entry) => entry.id === skillId)!
    expect(skill.files.find((file) => file.id === notesId)?.name).toBe('outline.md')

    workspace = duplicateFile(workspace, skillId, notesId)
    skill = workspace.skills.find((entry) => entry.id === skillId)!
    expect(skill.files.map((file) => file.name)).toContain('outline-copy.md')
    expect(skill.files).toHaveLength(3)

    workspace = deleteFile(workspace, skillId, notesId)
    skill = workspace.skills.find((entry) => entry.id === skillId)!
    expect(skill.files.map((file) => file.name)).not.toContain('outline.md')
    expect(skill.files).toHaveLength(2)
  })

  it('protects the SKILL.md publish contract', () => {
    let workspace = createDefaultWorkspace()
    const skill = workspace.skills[0]
    const skillFile = skill.files[0]

    const renamed = renameFile(workspace, skill.id, skillFile.id, 'other.md')
    expect(renamed.skills[0].files[0].name).toBe(SKILL_FILE)

    const deleted = deleteFile(workspace, skill.id, skillFile.id)
    expect(deleted.skills[0].files).toHaveLength(1)

    workspace = updateFileContent(
      workspace,
      skill.id,
      skillFile.id,
      '# Updated\n\nA much better workflow.',
    )
    expect(workspace.skills[0].files[0].content).toContain('much better workflow')
  })

  it('publishes a complete local Skill and compares drafts honestly', () => {
    let workspace = createDefaultWorkspace()
    const skillId = workspace.activeSkillId!
    workspace = updateSkillMeta(workspace, skillId, {
      name: { en: 'Research Synthesizer', ar: 'مُركّب البحث' },
      category: 'rag',
      level: 'advanced',
      version: '1.2.0',
      slug: 'research-synthesizer',
      tags: ['research', 'citations'],
      compatibility: ['Claude'],
    })
    workspace = updateFileContent(
      workspace,
      skillId,
      workspace.skills[0].activeFileId,
      '# Research Synthesizer\n\nGrounded answers only.',
    )

    const draft = workspace.skills[0]
    const published = builderSkillToSkill(draft, 'hakim')

    expect(published.id).toBe(publishedSkillId(draft.id))
    expect(published.name.ar).toBe('مُركّب البحث')
    expect(published.slug).toBe('research-synthesizer')
    expect(published.content).toContain('Grounded answers only.')
    expect(published.ownedByUser).toBe(true)
    expect(published.isDemo).toBe(false)
    expect(published.rating).toBe(0)
    expect(isPublishedEqual(draft, published)).toBe(true)

    const changed = updateFileContent(
      workspace,
      skillId,
      draft.activeFileId,
      '# Research Synthesizer\n\nChanged after publishing.',
    )
    expect(isPublishedEqual(changed.skills[0], published)).toBe(false)
  })
})

describe('builder workspace validation', () => {
  it('round-trips a valid workspace through JSON', () => {
    let workspace = createDefaultWorkspace()
    workspace = createSkill(workspace, 'Second Skill')
    workspace = createFile(workspace, workspace.activeSkillId!, 'notes.md')

    const parsed = parseBuilderWorkspace(exportWorkspace(workspace))
    expect(parsed).not.toBeNull()
    expect(parsed?.skills).toHaveLength(2)
    expect(parsed?.activeSkillId).toBe(workspace.activeSkillId)
    expect(parsed?.skills[0].files[1].name).toBe('notes.md')
  })

  it('rejects malformed JSON, wrong versions and broken skills', () => {
    expect(parseBuilderWorkspace('{')).toBeNull()
    expect(parseBuilderWorkspace(JSON.stringify({ schemaVersion: 2, skills: [] }))).toBeNull()
    expect(parseBuilderWorkspace(JSON.stringify({ schemaVersion: 1, skills: [{}] }))).toBeNull()
    expect(
      parseBuilderWorkspace(
        JSON.stringify({ schemaVersion: 1, skills: [], activeSkillId: undefined }),
      ),
    ).toBeNull()
  })

  it('rejects unknown categories, missing files and oversized content', () => {
    const base = JSON.parse(exportWorkspace(createDefaultWorkspace())) as Record<string, unknown>
    const skills = base.skills as Array<Record<string, unknown>>

    const badCategory = structuredClone(base)
    ;(badCategory.skills as Array<Record<string, unknown>>)[0].meta = {
      ...(skills[0].meta as Record<string, unknown>),
      category: 'not-a-category',
    }
    expect(parseBuilderWorkspace(JSON.stringify(badCategory))).toBeNull()

    const noFiles = structuredClone(base)
    ;(noFiles.skills as Array<Record<string, unknown>>)[0].files = []
    noFiles.activeSkillId = (noFiles.skills as Array<Record<string, unknown>>)[0].id
    expect(parseBuilderWorkspace(JSON.stringify(noFiles))).toBeNull()

    const huge = structuredClone(base)
    const hugeFile = (huge.skills as Array<Record<string, unknown>>)[0].files as Array<
      Record<string, unknown>
    >
    hugeFile[0].content = 'x'.repeat(MAX_FILE_CONTENT + 1)
    expect(parseBuilderWorkspace(JSON.stringify(huge))).toBeNull()
  })
})
