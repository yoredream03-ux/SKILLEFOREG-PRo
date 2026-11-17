import type { UserProfile } from '@/types/domain'

/** The signed-in demo profile. No real authentication exists in this build. */
export const currentProfileId = 'hakim'

/**
 * Demo creators. Every profile is explicitly marked `isDemo`, and rank is kept
 * separate from the personal identity colour on purpose:
 * Hakim (Gold/violet), Shaitan (Silver/crimson), Khalid (Bronze/ivory).
 */
export const demoProfiles: readonly UserProfile[] = [
  {
    id: 'layla',
    handle: '@layla',
    displayName: 'Layla',
    bio: {
      en: 'Systems designer who turns fuzzy agent ideas into reliable workflows.',
      ar: 'مصممة أنظمة تحوّل أفكار الوكلاء الغامضة إلى تدفقات عمل موثوقة.',
    },
    identityColor: 'teal',
    rank: 'diamond',
    xp: 7240,
    reputation: 96,
    achievements: ['top-creator', 'agent-architect', 'mentor'],
    publishedSkills: 26,
    isDemo: true,
  },
  {
    id: 'omar',
    handle: '@omar',
    displayName: 'Omar',
    bio: {
      en: 'Data and MLOps practitioner focused on observable, boring pipelines.',
      ar: 'ممارس في البيانات وMLOps يركّز على خطوط أنابيب واضحة وقابلة للمراقبة.',
    },
    identityColor: 'amber',
    rank: 'gold',
    xp: 4120,
    reputation: 79,
    achievements: ['data-storyteller', 'streak-12'],
    publishedSkills: 17,
    isDemo: true,
  },
  {
    id: 'hakim',
    handle: '@hakim',
    displayName: 'Hakim',
    bio: {
      en: 'Prompt engineer building calm, inspectable AI systems.',
      ar: 'مهندس أوامر يبني أنظمة ذكاء اصطناعي هادئة وقابلة للتفتيش.',
    },
    identityColor: 'violet',
    rank: 'gold',
    xp: 3420,
    reputation: 87,
    achievements: ['prompt-master', 'streak-12', 'top-creator'],
    publishedSkills: 12,
    isDemo: true,
  },
  {
    id: 'nour',
    handle: '@nour',
    displayName: 'Nour',
    bio: {
      en: 'Retrieval and evaluation nerd. Citations or it did not happen.',
      ar: 'مهتمة بالاسترجاع والتقييم. لا نتيجة بلا استشهاد.',
    },
    identityColor: 'rose',
    rank: 'silver',
    xp: 2210,
    reputation: 68,
    achievements: ['early-adopter'],
    publishedSkills: 9,
    isDemo: true,
  },
  {
    id: 'shaitan',
    handle: '@shaitan',
    displayName: 'Shaitan',
    bio: {
      en: 'Automation tinkerer. Ships small tools that remove repetitive work.',
      ar: 'مهووس بالأتمتة. يبني أدوات صغيرة تزيل العمل المتكرر.',
    },
    identityColor: 'crimson',
    rank: 'silver',
    xp: 1840,
    reputation: 64,
    achievements: ['code-reviewer', 'early-adopter'],
    publishedSkills: 8,
    isDemo: true,
  },
  {
    id: 'khalid',
    handle: '@khalid',
    displayName: 'Khalid',
    bio: {
      en: 'Vision and data quality. Quietly fixing the labels everyone ignores.',
      ar: 'الرؤية الحاسوبية وجودة البيانات. يصلح بهدوء التسميات التي يتجاهلها الجميع.',
    },
    identityColor: 'ivory',
    rank: 'bronze',
    xp: 640,
    reputation: 41,
    achievements: ['early-adopter'],
    publishedSkills: 4,
    isDemo: true,
  },
]

/** Catalog lives in its own module; re-exported here for existing imports. */
export { demoSkills } from './skills'

export function findProfile(id: string): UserProfile | undefined {
  return demoProfiles.find((profile) => profile.id === id)
}
