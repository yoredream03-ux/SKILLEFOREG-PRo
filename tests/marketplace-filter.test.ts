import { describe, expect, it } from 'vitest'
import { demoSkills } from '@/data/skills'
import { categoryOrder } from '@/lib/taxonomy'
import {
  filterSkills,
  sortSkills,
  type MarketplaceFilters,
} from '@/features/marketplace/filterSkills'

const baseFilters: MarketplaceFilters = {
  query: '',
  category: 'all',
  minRating: 0,
  tab: 'all',
}

const noFavorites = new Set<string>()

describe('demo catalog shape', () => {
  it('ships 24 skills, two per approved category', () => {
    expect(demoSkills).toHaveLength(24)
    for (const category of categoryOrder) {
      const count = demoSkills.filter((skill) => skill.category === category).length
      expect(count, category).toBe(2)
    }
  })

  it('keeps exactly eight featured skills and six creators', () => {
    expect(demoSkills.filter((skill) => skill.featured)).toHaveLength(8)
    expect(new Set(demoSkills.map((skill) => skill.authorId)).size).toBe(6)
  })

  it('has unique ids and slugs', () => {
    expect(new Set(demoSkills.map((skill) => skill.id)).size).toBe(24)
    expect(new Set(demoSkills.map((skill) => skill.slug)).size).toBe(24)
  })
})

describe('marketplace filtering', () => {
  it('searches names in both languages and tags', () => {
    const english = filterSkills(demoSkills, noFavorites, { ...baseFilters, query: 'voice persona' })
    expect(english.map((skill) => skill.id)).toEqual(['skill-voice-persona'])

    const arabic = filterSkills(demoSkills, noFavorites, { ...baseFilters, query: 'ناسج الاسترجاع' })
    expect(arabic.map((skill) => skill.id)).toEqual(['skill-retrieval-weaver'])

    const byTag = filterSkills(demoSkills, noFavorites, { ...baseFilters, query: 'webhooks' })
    expect(byTag.map((skill) => skill.id)).toEqual(['skill-workflow-conductor'])
  })

  it('combines category, rating and query filters', () => {
    const voice = filterSkills(demoSkills, noFavorites, { ...baseFilters, category: 'voice' })
    expect(voice).toHaveLength(2)

    const highVoice = filterSkills(demoSkills, noFavorites, {
      ...baseFilters,
      category: 'voice',
      minRating: 4.5,
    })
    expect(highVoice.map((skill) => skill.id)).toEqual(['skill-voice-persona'])

    const none = filterSkills(demoSkills, noFavorites, {
      ...baseFilters,
      category: 'voice',
      query: 'retrieval',
    })
    expect(none).toEqual([])
  })

  it('filters featured, trending and vault collections', () => {
    const featured = filterSkills(demoSkills, noFavorites, { ...baseFilters, tab: 'featured' })
    expect(featured).toHaveLength(8)
    expect(featured.every((skill) => skill.featured)).toBe(true)

    const trending = filterSkills(demoSkills, noFavorites, { ...baseFilters, tab: 'trending' })
    expect(trending.length).toBeGreaterThan(0)
    expect(trending.every((skill) => skill.trending)).toBe(true)

    const favorites = new Set(['skill-voice-persona', 'skill-mlops-watchtower'])
    const vault = filterSkills(demoSkills, favorites, { ...baseFilters, tab: 'vault' })
    expect(vault.map((skill) => skill.id)).toEqual([
      'skill-voice-persona',
      'skill-mlops-watchtower',
    ])
  })

  it('treats a blank query as no search', () => {
    expect(filterSkills(demoSkills, noFavorites, { ...baseFilters, query: '   ' })).toHaveLength(24)
  })
})

describe('marketplace sorting', () => {
  const usage = sortSkills(demoSkills, 'popular').map((skill) => skill.usageCount)
  const ratings = sortSkills(demoSkills, 'rating').map((skill) => skill.rating)
  const timestamps = sortSkills(demoSkills, 'newest').map((skill) =>
    Date.parse(`${skill.updatedAt}T00:00:00`),
  )

  it('sorts by usage, rating and update date descending', () => {
    expect(usage).toEqual([...usage].sort((a, b) => b - a))
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a))
    for (let index = 0; index < timestamps.length - 1; index += 1) {
      expect(timestamps[index]).toBeGreaterThanOrEqual(timestamps[index + 1])
    }
  })

  it('does not mutate the source array', () => {
    const first = demoSkills[0]
    sortSkills(demoSkills, 'rating')
    expect(demoSkills[0]).toBe(first)
  })
})
