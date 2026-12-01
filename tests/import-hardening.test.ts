import { describe, expect, it } from 'vitest'
import { currentProfileId } from '@/data/demo'
import { builderSkillToSkill, createDefaultWorkspace } from '@/features/builder/builderStore'
import {
  MAX_IMPORT_BYTES,
  MAX_LOCAL_SKILLS,
  createDefaultData,
  validateAppDataImport,
} from '@/store/appData'
import type { Review } from '@/types/domain'

const base = createDefaultData()
const localSkill = builderSkillToSkill(createDefaultWorkspace().skills[0], currentProfileId)
const review: Review = {
  id: 'review-hardening-1',
  skillId: 'skill-prompt-architect',
  authorId: currentProfileId,
  rating: 5,
  body: { en: 'A valid review.', ar: 'مراجعة صالحة.' },
  createdAt: '2026-11-20T10:00:00.000Z',
  helpfulCount: 0,
}

function rawWith(patch: Record<string, unknown>): string {
  return JSON.stringify({ ...base, ...patch })
}

function reason(raw: string): string | null {
  const result = validateAppDataImport(raw)
  return result.ok ? null : result.reason
}

describe('import hardening', () => {
  it('rejects files larger than the byte limit', () => {
    expect(reason('x'.repeat(MAX_IMPORT_BYTES + 1))).toBe('size')
  })

  it('rejects more local skills than the workspace allows', () => {
    const localSkills = Array.from({ length: MAX_LOCAL_SKILLS + 1 }, (_, index) => ({
      ...localSkill,
      id: `local-skill-${index}`,
    }))
    expect(reason(rawWith({ localSkills }))).toBe('limits')
  })

  it('rejects more local reviews than the workspace allows', () => {
    const reviews = Array.from({ length: 101 }, (_, index) => ({
      ...review,
      id: `review-limit-${index}`,
    }))
    expect(reason(rawWith({ reviews }))).toBe('limits')
  })

  it('rejects duplicate library ids and unknown progress keys', () => {
    expect(
      reason(
        rawWith({
          library: {
            ...base.library,
            saved: [base.library.saved[0], base.library.saved[0]],
          },
        }),
      ),
    ).toBe('shape')

    expect(
      reason(
        rawWith({
          library: { ...base.library, progress: { 'ghost-skill': 20 } },
        }),
      ),
    ).toBe('shape')
  })

  it('rejects out-of-range progress and malformed overrides', () => {
    expect(
      reason(
        rawWith({
          library: { ...base.library, progress: { 'skill-agent-orchard': 101 } },
        }),
      ),
    ).toBe('shape')

    expect(
      reason(
        rawWith({
          overrides: {
            'skill-agent-orchard': { patch: { name: { en: 3 } }, deleted: false },
          },
        }),
      ),
    ).toBe('shape')

    expect(
      reason(
        rawWith({
          overrides: {
            'skill-agent-orchard': { patch: {}, deleted: 'yes' },
          },
        }),
      ),
    ).toBe('shape')
  })

  it('rejects helpful ids that reference unknown reviews', () => {
    expect(reason(rawWith({ reviewHelpfulIds: ['review-ghost'] }))).toBe('shape')
    expect(reason(rawWith({ reviewHelpfulIds: [review.id, review.id] }))).toBe('shape')
  })

  it('rejects duplicate and demo-colliding local skill ids', () => {
    expect(
      reason(
        rawWith({
          localSkills: [
            { ...localSkill, id: 'local-duplicate' },
            { ...localSkill, id: 'local-duplicate' },
          ],
        }),
      ),
    ).toBe('shape')

    expect(
      reason(rawWith({ localSkills: [{ ...localSkill, id: 'skill-agent-orchard' }] })),
    ).toBe('shape')
  })

  it('rejects local skills and reviews from unknown profiles', () => {
    expect(
      reason(rawWith({ localSkills: [{ ...localSkill, authorId: 'ghost-profile' }] })),
    ).toBe('shape')

    expect(
      reason(rawWith({ reviews: [{ ...review, authorId: 'ghost-profile' }] })),
    ).toBe('shape')
  })

  it('rejects duplicate review ids and duplicate author+skill reviews', () => {
    expect(
      reason(
        rawWith({
          reviews: [
            { ...review, id: 'review-duplicate' },
            { ...review, id: 'review-duplicate', skillId: 'skill-citation-auditor' },
          ],
        }),
      ),
    ).toBe('shape')

    expect(
      reason(
        rawWith({
          reviews: [
            { ...review, id: 'review-a' },
            { ...review, id: 'review-b' },
          ],
        }),
      ),
    ).toBe('shape')
  })

  it('rejects oversized skill content and string fields', () => {
    expect(
      reason(rawWith({ localSkills: [{ ...localSkill, content: 'x'.repeat(200_001) }] })),
    ).toBe('shape')

    expect(
      reason(
        rawWith({
          localSkills: [{ ...localSkill, name: { en: 'x'.repeat(2_001), ar: '' } }],
        }),
      ),
    ).toBe('shape')
  })

  it('accepts a complete valid workspace unchanged', () => {
    const raw = rawWith({
      localSkills: [localSkill],
      reviews: [review],
      reviewHelpfulIds: [review.id],
    })
    const result = validateAppDataImport(raw)

    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.data.localSkills).toHaveLength(1)
    expect(result.data.reviews).toEqual([review])
    expect(result.data.reviewHelpfulIds).toEqual([review.id])
  })
})
