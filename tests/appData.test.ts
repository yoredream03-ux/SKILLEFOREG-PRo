import { describe, expect, it } from 'vitest'
import { currentProfileId } from '@/data/demo'
import { builderSkillToSkill, createDefaultWorkspace } from '@/features/builder/builderStore'
import {
  appDataReducer,
  createDefaultData,
  deletedSkillCount,
  parseAppData,
  resolveLocalReviews,
  resolveProfile,
  resolveReviews,
  resolveSkills,
  validateAppDataImport,
} from '@/store/appData'

describe('app data defaults and parsing', () => {
  it('creates a versioned, local-only default state', () => {
    const data = createDefaultData()
    expect(data.schemaVersion).toBe(1)
    expect(data.profile.xp).toBe(3420)
    expect(data.library.saved).toContain('skill-agent-orchard')
    expect(resolveProfile(data).rank).toBe('gold')
  })

  it('derives the published count from visible authored skills', () => {
    const data = createDefaultData()
    const authored = resolveSkills(data).filter(
      (skill) => skill.authorId === resolveProfile(data).id,
    )
    expect(resolveProfile(data).publishedSkills).toBe(authored.length)
  })

  it('falls back to defaults for invalid JSON, wrong versions and unknown ids', () => {
    expect(parseAppData('{not json').schemaVersion).toBe(1)
    expect(parseAppData(JSON.stringify({ schemaVersion: 2 })).profile.xp).toBe(3420)

    const raw = JSON.stringify({
      schemaVersion: 1,
      profile: { xp: 999, reputation: 12 },
      library: { saved: ['skill-prompt-architect', 'ghost-skill'], favorites: ['ghost'], progress: {} },
      overrides: { 'ghost-skill': { patch: {}, deleted: true } },
      localSkills: [],
    })
    const parsed = parseAppData(raw)
    expect(parsed.profile).toEqual({ xp: 999, reputation: 12 })
    expect(parsed.library.saved).toEqual(['skill-prompt-architect'])
    expect(parsed.overrides).toEqual({})
  })

  it('drops malformed local skills instead of letting them reach the UI', () => {
    const valid = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
    const raw = JSON.stringify({
      ...createDefaultData(),
      localSkills: [{ id: 'local-broken' }, { ...valid, name: null }, valid],
    })

    const parsed = parseAppData(raw)
    expect(parsed.localSkills).toEqual([valid])
    expect(resolveSkills(parsed).some((skill) => skill.id === valid.id)).toBe(true)
  })

  it('restores a valid local skill with an empty SKILL.md body', () => {
    const valid = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
    const raw = JSON.stringify({
      ...createDefaultData(),
      localSkills: [{ ...valid, content: '' }],
    })

    const parsed = parseAppData(raw)
    expect(parsed.localSkills).toHaveLength(1)
    expect(parsed.localSkills[0].content).toBe('')
  })

  it('rejects imported skills with invalid dates but repairs persisted ones', () => {
    const valid = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
    const invalid = { ...valid, updatedAt: '2026-02-30' }
    const raw = JSON.stringify({
      ...createDefaultData(),
      localSkills: [invalid],
    })

    expect(validateAppDataImport(raw)).toEqual({ ok: false, reason: 'shape' })

    const repaired = parseAppData(raw)
    expect(repaired.localSkills).toHaveLength(1)
    expect(repaired.localSkills[0].updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(repaired.localSkills[0].updatedAt).not.toBe('2026-02-30')
  })

  it('sanitizes numeric patches and progress bounds', () => {
    const raw = JSON.stringify({
      schemaVersion: 1,
      profile: { xp: -5, reputation: 'nope' },
      library: {
        saved: [],
        favorites: [],
        progress: { 'skill-prompt-architect': 240 },
      },
      overrides: {},
      localSkills: [],
    })
    const parsed = parseAppData(raw)
    expect(parsed.profile.xp).toBe(0)
    expect(parsed.profile.reputation).toBe(87)
    expect(parsed.library.progress['skill-prompt-architect']).toBe(100)
  })
})

describe('library and skill overrides', () => {
  it('toggles a skill in the saved library', () => {
    let state = createDefaultData()
    state = appDataReducer(state, { type: 'library/toggle', skillId: 'skill-prompt-architect' })
    expect(state.library.saved).toContain('skill-prompt-architect')

    state = appDataReducer(state, { type: 'library/toggle', skillId: 'skill-prompt-architect' })
    expect(state.library.saved).not.toContain('skill-prompt-architect')
  })

  it('toggles favorites independently from saved skills', () => {
    let state = createDefaultData()
    state = appDataReducer(state, { type: 'library/favorite', skillId: 'skill-citation-auditor' })
    expect(state.library.favorites).toEqual(['skill-citation-auditor'])
    expect(state.library.saved).not.toContain('skill-citation-auditor')

    state = appDataReducer(state, { type: 'library/favorite', skillId: 'skill-citation-auditor' })
    expect(state.library.favorites).toEqual([])
  })

  it('keeps the untouched locale when a skill is edited', () => {
    let state = createDefaultData()
    state = appDataReducer(state, {
      type: 'skill/save',
      skillId: 'skill-prompt-architect',
      patch: { name: { en: 'Prompt Architect Pro' } },
    })

    const skill = resolveSkills(state).find((entry) => entry.id === 'skill-prompt-architect')
    expect(skill?.name.en).toBe('Prompt Architect Pro')
    expect(skill?.name.ar).toBe('مهندس الأوامر')
  })

  it('deletes, restores and reports hidden skills without losing edits', () => {
    let state = createDefaultData()
    state = appDataReducer(state, {
      type: 'skill/save',
      skillId: 'skill-agent-orchard',
      patch: { level: 'beginner' },
    })
    state = appDataReducer(state, { type: 'skill/delete', skillId: 'skill-agent-orchard' })

    expect(resolveSkills(state).some((skill) => skill.id === 'skill-agent-orchard')).toBe(false)
    expect(deletedSkillCount(state)).toBe(1)

    state = appDataReducer(state, { type: 'skill/restore', skillId: 'skill-agent-orchard' })
    const restored = resolveSkills(state).find((skill) => skill.id === 'skill-agent-orchard')
    expect(restored?.level).toBe('beginner')
    expect(deletedSkillCount(state)).toBe(0)
  })

  it('restores every deleted skill but keeps edits', () => {
    let state = createDefaultData()
    state = appDataReducer(state, { type: 'skill/delete', skillId: 'skill-agent-orchard' })
    state = appDataReducer(state, { type: 'skill/delete', skillId: 'skill-mlops-watchtower' })
    state = appDataReducer(state, {
      type: 'skill/save',
      skillId: 'skill-prompt-architect',
      patch: { tagline: { en: 'A sharper tagline for testing.' } },
    })
    state = appDataReducer(state, { type: 'skills/restoreAll' })

    expect(deletedSkillCount(state)).toBe(0)
    expect(resolveSkills(state)).toHaveLength(24)
    expect(
      resolveSkills(state).find((skill) => skill.id === 'skill-prompt-architect')?.tagline.en,
    ).toBe('A sharper tagline for testing.')
  })

  it('hides reviews for a deleted skill and restores them with the skill', () => {
    let state = createDefaultData()
    const skillId = 'skill-prompt-architect'
    const localReview = {
      id: 'review-local-orphan-check',
      skillId,
      authorId: currentProfileId,
      rating: 5,
      body: { en: 'Visible only while the skill exists.', ar: 'تظهر فقط ما دامت المهارة موجودة.' },
      createdAt: '2026-11-20T10:00:00.000Z',
      helpfulCount: 0,
    }
    state = appDataReducer(state, { type: 'review/add', review: localReview })

    expect(resolveReviews(state).some((review) => review.skillId === skillId)).toBe(true)
    expect(resolveLocalReviews(state)).toHaveLength(1)

    state = appDataReducer(state, { type: 'skill/delete', skillId })
    expect(resolveReviews(state).some((review) => review.skillId === skillId)).toBe(false)
    expect(resolveLocalReviews(state)).toHaveLength(0)

    state = appDataReducer(state, { type: 'skill/restore', skillId })
    expect(resolveReviews(state).some((review) => review.skillId === skillId)).toBe(true)
    expect(resolveLocalReviews(state)).toHaveLength(1)
  })
})
