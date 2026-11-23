import { describe, expect, it } from 'vitest'
import { currentProfileId } from '@/data/demo'
import { builderSkillToSkill, createDefaultWorkspace } from '@/features/builder/builderStore'
import {
  appDataReducer,
  createDefaultData,
  exportAppData,
  validateAppDataImport,
} from '@/store/appData'
import type { Review } from '@/types/domain'

function richWorkspace() {
  const localSkill = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
  const review: Review = {
    id: 'review-import-1',
    skillId: localSkill.id,
    authorId: currentProfileId,
    rating: 5,
    body: { en: 'Imported review.', ar: 'مراجعة مستوردة.' },
    createdAt: '2026-11-20T10:00:00.000Z',
    helpfulCount: 0,
  }

  let data = createDefaultData()
  data = appDataReducer(data, { type: 'library/favorite', skillId: 'skill-prompt-architect' })
  data = appDataReducer(data, { type: 'skill/localPublish', skill: localSkill })
  data = appDataReducer(data, { type: 'review/add', review })
  return data
}

describe('workspace import validation', () => {
  it('round-trips a complete export without losing state', () => {
    const data = richWorkspace()
    const result = validateAppDataImport(exportAppData(data))

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data).toEqual(data)
    expect(result.data.localSkills).toHaveLength(1)
    expect(result.data.reviews).toHaveLength(1)
    expect(result.data.library.favorites).toContain('skill-prompt-architect')
  })

  it('accepts an empty SKILL.md body produced by the Builder', () => {
    const localSkill = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
    let data = createDefaultData()
    data = appDataReducer(data, {
      type: 'skill/localPublish',
      skill: { ...localSkill, content: '' },
    })

    const result = validateAppDataImport(exportAppData(data))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data.localSkills).toHaveLength(1)
    expect(result.data.localSkills[0].content).toBe('')
  })

  it('rejects empty files and malformed JSON', () => {
    expect(validateAppDataImport('')).toEqual({ ok: false, reason: 'empty' })
    expect(validateAppDataImport('   ')).toEqual({ ok: false, reason: 'empty' })
    expect(validateAppDataImport('{not json')).toEqual({ ok: false, reason: 'json' })
    expect(validateAppDataImport('null')).toEqual({ ok: false, reason: 'shape' })
  })

  it('rejects unsupported schema versions', () => {
    const raw = JSON.stringify({ ...createDefaultData(), schemaVersion: 2 })
    expect(validateAppDataImport(raw)).toEqual({ ok: false, reason: 'version' })
  })

  it('rejects missing fields, unknown ids and incomplete local skills', () => {
    const base = createDefaultData()

    expect(
      validateAppDataImport(JSON.stringify({ ...base, library: undefined })),
    ).toEqual({ ok: false, reason: 'shape' })

    expect(
      validateAppDataImport(
        JSON.stringify({
          ...base,
          library: { ...base.library, saved: ['ghost-skill'] },
        }),
      ),
    ).toEqual({ ok: false, reason: 'shape' })

    expect(
      validateAppDataImport(JSON.stringify({ ...base, localSkills: [{ id: 'local-broken' }] })),
    ).toEqual({ ok: false, reason: 'shape' })

    expect(
      validateAppDataImport(
        JSON.stringify({
          ...base,
          reviews: [
            {
              id: 'review-bad',
              skillId: 'ghost-skill',
              authorId: currentProfileId,
              rating: 5,
              body: { en: 'Text', ar: 'نص' },
              createdAt: '2026-11-20T10:00:00.000Z',
              helpfulCount: 0,
            },
          ],
        }),
      ),
    ).toEqual({ ok: false, reason: 'shape' })
  })
})
