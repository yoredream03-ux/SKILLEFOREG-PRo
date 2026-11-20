/** Domain models for SkillForge OS V5. Mirrors docs/phase-0-audit.md §5. */

export type Rank = 'bronze' | 'silver' | 'gold' | 'diamond'

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced'

export type CategoryId =
  | 'prompt'
  | 'finetuning'
  | 'code'
  | 'voice'
  | 'vision'
  | 'labeling'
  | '3d'
  | 'rag'
  | 'mlops'
  | 'video'
  | 'agents'
  | 'automation'

export type IdentityColor = 'violet' | 'crimson' | 'ivory' | 'teal' | 'amber' | 'rose'

export interface LocalizedText {
  readonly en: string
  readonly ar: string
}

export interface Skill {
  readonly id: string
  readonly slug: string
  readonly name: LocalizedText
  readonly tagline: LocalizedText
  readonly description: LocalizedText
  readonly category: CategoryId
  readonly version: string
  readonly authorId: string
  readonly tags: readonly string[]
  readonly rating: number
  readonly reviewCount: number
  readonly usageCount: number
  readonly level: SkillLevel
  readonly verified: boolean
  readonly featured: boolean
  readonly trending: boolean
  readonly compatibility: readonly string[]
  readonly requirements: readonly LocalizedText[]
  readonly install: string
  /** SKILL.md body. Rendered through the safe renderer in a later phase. */
  readonly content: string
  readonly updatedAt: string
  readonly isDemo: boolean
  readonly ownedByUser?: boolean
  /** Demo mastery progress for the current profile, 0–100. */
  readonly progress: number
}

export interface Review {
  readonly id: string
  readonly skillId: string
  readonly authorId: string
  /** 1–5 stars, always an integer. */
  readonly rating: number
  /** Bilingual review body; local reviews store the same text in both fields. */
  readonly body: LocalizedText
  /** Full ISO timestamp. */
  readonly createdAt: string
  readonly helpfulCount: number
}

export interface UserProfile {
  readonly id: string
  readonly handle: string
  readonly displayName: string
  readonly bio: LocalizedText
  /** Personal identity colour — deliberately independent from rank. */
  readonly identityColor: IdentityColor
  readonly rank: Rank
  readonly xp: number
  readonly reputation: number
  readonly achievements: readonly string[]
  readonly publishedSkills: number
  readonly isDemo: boolean
}
