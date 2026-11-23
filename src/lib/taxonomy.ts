import type { CategoryId, IdentityColor, SkillLevel } from '@/types/domain'
import type { TranslationKey } from '@/lib/i18n'

export interface CategoryMeta {
  readonly id: CategoryId
  readonly labelKey: TranslationKey
  readonly chip: string
  readonly bar: string
  readonly orb: string
}

/** The 12 approved categories from docs/phase-0-audit.md §5. */
export const categoryOrder: readonly CategoryId[] = [
  'prompt',
  'finetuning',
  'code',
  'voice',
  'vision',
  'labeling',
  '3d',
  'rag',
  'mlops',
  'video',
  'agents',
  'automation',
]

export const categoryMeta: Record<CategoryId, CategoryMeta> = {
  prompt: {
    id: 'prompt',
    labelKey: 'overview.category.prompt',
    chip: 'border-category-prompt/30 bg-category-prompt/12 text-category-prompt',
    bar: 'bg-category-prompt',
    orb: 'bg-category-prompt/20',
  },
  finetuning: {
    id: 'finetuning',
    labelKey: 'overview.category.finetuning',
    chip: 'border-category-finetuning/30 bg-category-finetuning/12 text-category-finetuning',
    bar: 'bg-category-finetuning',
    orb: 'bg-category-finetuning/20',
  },
  code: {
    id: 'code',
    labelKey: 'overview.category.code',
    chip: 'border-category-code/30 bg-category-code/12 text-category-code',
    bar: 'bg-category-code',
    orb: 'bg-category-code/20',
  },
  voice: {
    id: 'voice',
    labelKey: 'overview.category.voice',
    chip: 'border-category-voice/30 bg-category-voice/12 text-category-voice',
    bar: 'bg-category-voice',
    orb: 'bg-category-voice/20',
  },
  vision: {
    id: 'vision',
    labelKey: 'overview.category.vision',
    chip: 'border-category-vision/30 bg-category-vision/12 text-category-vision',
    bar: 'bg-category-vision',
    orb: 'bg-category-vision/20',
  },
  labeling: {
    id: 'labeling',
    labelKey: 'overview.category.labeling',
    chip: 'border-category-labeling/30 bg-category-labeling/12 text-category-labeling',
    bar: 'bg-category-labeling',
    orb: 'bg-category-labeling/20',
  },
  '3d': {
    id: '3d',
    labelKey: 'overview.category.3d',
    chip: 'border-category-3d/30 bg-category-3d/12 text-category-3d',
    bar: 'bg-category-3d',
    orb: 'bg-category-3d/20',
  },
  rag: {
    id: 'rag',
    labelKey: 'overview.category.rag',
    chip: 'border-category-rag/30 bg-category-rag/12 text-category-rag',
    bar: 'bg-category-rag',
    orb: 'bg-category-rag/20',
  },
  mlops: {
    id: 'mlops',
    labelKey: 'overview.category.mlops',
    chip: 'border-category-mlops/30 bg-category-mlops/12 text-category-mlops',
    bar: 'bg-category-mlops',
    orb: 'bg-category-mlops/20',
  },
  video: {
    id: 'video',
    labelKey: 'overview.category.video',
    chip: 'border-category-video/30 bg-category-video/12 text-category-video',
    bar: 'bg-category-video',
    orb: 'bg-category-video/20',
  },
  agents: {
    id: 'agents',
    labelKey: 'overview.category.agents',
    chip: 'border-category-agents/30 bg-category-agents/12 text-category-agents',
    bar: 'bg-category-agents',
    orb: 'bg-category-agents/20',
  },
  automation: {
    id: 'automation',
    labelKey: 'overview.category.automation',
    chip: 'border-category-automation/30 bg-category-automation/12 text-category-automation',
    bar: 'bg-category-automation',
    orb: 'bg-category-automation/20',
  },
}

export interface IdentityMeta {
  readonly id: IdentityColor
  readonly avatar: string
  readonly dot: string
  readonly soft: string
  readonly orb: string
}

/** Personal identity colours, intentionally unrelated to rank colours. */
export const identityMeta: Record<IdentityColor, IdentityMeta> = {
  violet: {
    id: 'violet',
    avatar: 'bg-identity-violet text-white dark:text-neutral-900',
    dot: 'bg-identity-violet',
    soft: 'border-identity-violet/30 bg-identity-violet/15 text-identity-violet',
    orb: 'bg-identity-violet/20',
  },
  crimson: {
    id: 'crimson',
    avatar: 'bg-identity-crimson text-white dark:text-neutral-900',
    dot: 'bg-identity-crimson',
    soft: 'border-identity-crimson/30 bg-identity-crimson/15 text-identity-crimson',
    orb: 'bg-identity-crimson/20',
  },
  ivory: {
    id: 'ivory',
    avatar: 'bg-identity-ivory text-neutral-900',
    dot: 'bg-identity-ivory',
    soft: 'border-identity-ivory/40 bg-identity-ivory/20 text-foreground',
    orb: 'bg-identity-ivory/20',
  },
  teal: {
    id: 'teal',
    avatar: 'bg-identity-teal text-white dark:text-neutral-900',
    dot: 'bg-identity-teal',
    soft: 'border-identity-teal/30 bg-identity-teal/15 text-identity-teal',
    orb: 'bg-identity-teal/20',
  },
  amber: {
    id: 'amber',
    avatar: 'bg-identity-amber text-white dark:text-neutral-900',
    dot: 'bg-identity-amber',
    soft: 'border-identity-amber/30 bg-identity-amber/15 text-identity-amber',
    orb: 'bg-identity-amber/20',
  },
  rose: {
    id: 'rose',
    avatar: 'bg-identity-rose text-white dark:text-neutral-900',
    dot: 'bg-identity-rose',
    soft: 'border-identity-rose/30 bg-identity-rose/15 text-identity-rose',
    orb: 'bg-identity-rose/20',
  },
}

export const levelKeys: Record<SkillLevel, TranslationKey> = {
  beginner: 'overview.level.beginner',
  intermediate: 'overview.level.intermediate',
  advanced: 'overview.level.advanced',
}
