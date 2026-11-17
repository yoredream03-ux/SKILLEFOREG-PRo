import type { CategoryId, Skill } from '@/types/domain'

export type MarketplaceTab = 'all' | 'featured' | 'trending' | 'vault'
export type MarketplaceSort = 'popular' | 'newest' | 'rating'

export interface MarketplaceFilters {
  readonly query: string
  readonly category: CategoryId | 'all'
  readonly minRating: number
  readonly tab: MarketplaceTab
}

function normalize(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase()
}

function searchableText(skill: Skill): string {
  return normalize(
    [
      skill.name.en,
      skill.name.ar,
      skill.tagline.en,
      skill.tagline.ar,
      skill.description.en,
      skill.description.ar,
      skill.category,
      ...skill.tags,
    ].join(' '),
  )
}

/**
 * Pure filtering for the marketplace. Kept separate from the page so every
 * combination (tab × category × rating × query) is unit-tested.
 */
export function filterSkills(
  skills: readonly Skill[],
  favoriteIds: ReadonlySet<string>,
  filters: MarketplaceFilters,
): Skill[] {
  const query = normalize(filters.query.trim())

  return skills.filter((skill) => {
    if (filters.tab === 'featured' && !skill.featured) return false
    if (filters.tab === 'trending' && !skill.trending) return false
    if (filters.tab === 'vault' && !favoriteIds.has(skill.id)) return false
    if (filters.category !== 'all' && skill.category !== filters.category) return false
    if (filters.minRating > 0 && skill.rating < filters.minRating) return false
    if (query.length > 0 && !searchableText(skill).includes(query)) return false
    return true
  })
}

function timestamp(skill: Skill): number {
  const parsed = Date.parse(`${skill.updatedAt}T00:00:00`)
  return Number.isFinite(parsed) ? parsed : 0
}

/** Stable sorting with explicit tie-breakers so results never jump around. */
export function sortSkills(skills: readonly Skill[], sort: MarketplaceSort): Skill[] {
  const copy = [...skills]

  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => timestamp(b) - timestamp(a) || b.usageCount - a.usageCount)
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'popular':
    default:
      return copy.sort((a, b) => b.usageCount - a.usageCount || b.rating - a.rating)
  }
}
