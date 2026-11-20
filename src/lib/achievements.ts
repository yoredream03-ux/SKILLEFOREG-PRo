import type { TranslationKey } from '@/lib/i18n'

export type AchievementIcon =
  | 'award'
  | 'sparkles'
  | 'flame'
  | 'users'
  | 'star'
  | 'wand'
  | 'code'
  | 'medal'

export interface AchievementMeta {
  readonly id: string
  readonly titleKey: TranslationKey
  readonly bodyKey: TranslationKey
  readonly icon: AchievementIcon
}

/** Badge metadata used by creator profiles and the achievements panel. */
export const achievementOrder = [
  'prompt-master',
  'top-creator',
  'agent-architect',
  'data-storyteller',
  'streak-12',
  'mentor',
  'code-reviewer',
  'early-adopter',
] as const

export const achievementMeta: Record<string, AchievementMeta> = {
  'prompt-master': {
    id: 'prompt-master',
    titleKey: 'community.achievement.promptMaster.title',
    bodyKey: 'community.achievement.promptMaster.body',
    icon: 'wand',
  },
  'top-creator': {
    id: 'top-creator',
    titleKey: 'community.achievement.topCreator.title',
    bodyKey: 'community.achievement.topCreator.body',
    icon: 'award',
  },
  'agent-architect': {
    id: 'agent-architect',
    titleKey: 'community.achievement.agentArchitect.title',
    bodyKey: 'community.achievement.agentArchitect.body',
    icon: 'code',
  },
  'data-storyteller': {
    id: 'data-storyteller',
    titleKey: 'community.achievement.dataStoryteller.title',
    bodyKey: 'community.achievement.dataStoryteller.body',
    icon: 'sparkles',
  },
  'streak-12': {
    id: 'streak-12',
    titleKey: 'community.achievement.streak.title',
    bodyKey: 'community.achievement.streak.body',
    icon: 'flame',
  },
  mentor: {
    id: 'mentor',
    titleKey: 'community.achievement.mentor.title',
    bodyKey: 'community.achievement.mentor.body',
    icon: 'users',
  },
  'code-reviewer': {
    id: 'code-reviewer',
    titleKey: 'community.achievement.codeReviewer.title',
    bodyKey: 'community.achievement.codeReviewer.body',
    icon: 'code',
  },
  'early-adopter': {
    id: 'early-adopter',
    titleKey: 'community.achievement.earlyAdopter.title',
    bodyKey: 'community.achievement.earlyAdopter.body',
    icon: 'medal',
  },
}

export type LocalAchievementMetric =
  | 'localSkills'
  | 'saved'
  | 'favorites'
  | 'reviews'

export interface LocalAchievementMeta {
  readonly id: string
  readonly titleKey: TranslationKey
  readonly bodyKey: TranslationKey
  readonly metric: LocalAchievementMetric
  readonly target: number
  readonly icon: AchievementIcon
}

/**
 * Achievements derived from real local activity. Progress is computed from
 * the workspace store, so every bar reflects something the user actually did.
 */
export const localAchievements: readonly LocalAchievementMeta[] = [
  {
    id: 'local-publisher',
    titleKey: 'community.achievement.localPublisher.title',
    bodyKey: 'community.achievement.localPublisher.body',
    metric: 'localSkills',
    target: 1,
    icon: 'sparkles',
  },
  {
    id: 'local-built-two',
    titleKey: 'community.achievement.localBuiltTwo.title',
    bodyKey: 'community.achievement.localBuiltTwo.body',
    metric: 'localSkills',
    target: 2,
    icon: 'code',
  },
  {
    id: 'local-first-review',
    titleKey: 'community.achievement.localFirstReview.title',
    bodyKey: 'community.achievement.localFirstReview.body',
    metric: 'reviews',
    target: 1,
    icon: 'star',
  },
  {
    id: 'local-reviewer',
    titleKey: 'community.achievement.localReviewer.title',
    bodyKey: 'community.achievement.localReviewer.body',
    metric: 'reviews',
    target: 3,
    icon: 'medal',
  },
  {
    id: 'local-curator',
    titleKey: 'community.achievement.localCurator.title',
    bodyKey: 'community.achievement.localCurator.body',
    metric: 'saved',
    target: 3,
    icon: 'award',
  },
  {
    id: 'local-vault',
    titleKey: 'community.achievement.localVault.title',
    bodyKey: 'community.achievement.localVault.body',
    metric: 'favorites',
    target: 1,
    icon: 'star',
  },
]
