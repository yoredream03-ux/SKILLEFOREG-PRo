import type { Review } from '@/types/domain'

/**
 * Seeded workspace reviews. They are demo data: every profile is a demo
 * profile and every skill is part of the local sample catalog. User reviews
 * are stored separately in the versioned workspace and merged at render time.
 */
export const demoReviews: readonly Review[] = [
  {
    id: 'review-demo-prompt-architect-layla',
    skillId: 'skill-prompt-architect',
    authorId: 'layla',
    rating: 5,
    body: {
      en: 'The rubric step is the part everyone skips. It caught a hidden constraint on the first pass and saved a full review cycle.',
      ar: 'خطوة معيار التقييم هي ما يتجاهله الجميع. كشفت قيداً خفياً من المحاولة الأولى ووفّرت دورة مراجعة كاملة.',
    },
    createdAt: '2026-11-16T09:20:00.000Z',
    helpfulCount: 12,
  },
  {
    id: 'review-demo-prompt-architect-omar',
    skillId: 'skill-prompt-architect',
    authorId: 'omar',
    rating: 4,
    body: {
      en: 'Clear workflow and honest about what it will not do. I would like a few more examples for evaluation-heavy briefs.',
      ar: 'سير عمل واضح وصادق بشأن ما لا يفعله. أتمنى أمثلة إضافية للمتطلبات كثيفة التقييم.',
    },
    createdAt: '2026-11-12T14:05:00.000Z',
    helpfulCount: 5,
  },
  {
    id: 'review-demo-retrieval-weaver-nour',
    skillId: 'skill-retrieval-weaver',
    authorId: 'nour',
    rating: 5,
    body: {
      en: 'Citations are treated as a requirement, not decoration. The failure checklist is short enough to actually use.',
      ar: 'الاستشهادات شرط أساسي وليست زينة. قائمة الأعطال قصيرة بما يكفي لاستخدامها فعلاً.',
    },
    createdAt: '2026-11-15T18:40:00.000Z',
    helpfulCount: 9,
  },
  {
    id: 'review-demo-agent-orchard-shaitan',
    skillId: 'skill-agent-orchard',
    authorId: 'shaitan',
    rating: 4,
    body: {
      en: 'Good boundaries for agent handoffs. I paired it with an approval step and the orchestration stopped drifting.',
      ar: 'حدود جيدة لتسليم المهام بين الوكلاء. دمجته مع خطوة موافقة فتوقف التنسيق عن الانحراف.',
    },
    createdAt: '2026-11-14T11:10:00.000Z',
    helpfulCount: 4,
  },
  {
    id: 'review-demo-vision-inspector-khalid',
    skillId: 'skill-vision-inspector',
    authorId: 'khalid',
    rating: 5,
    body: {
      en: 'The inspection checklist separates capture problems from model problems. That alone made the labels cleaner.',
      ar: 'قائمة الفحص تفصل مشاكل التصوير عن مشاكل النموذج. هذا وحده جعل التسميات أنظف.',
    },
    createdAt: '2026-11-13T08:30:00.000Z',
    helpfulCount: 7,
  },
  {
    id: 'review-demo-lora-tuning-kit-omar',
    skillId: 'skill-lora-tuning-kit',
    authorId: 'omar',
    rating: 5,
    body: {
      en: 'Boring in the best way: dataset checks, a baseline and a rollback plan before a single training run.',
      ar: 'ممل بأفضل معنى: فحص البيانات وخط أساس وخطة تراجع قبل أي تشغيل تدريبي.',
    },
    createdAt: '2026-11-11T16:15:00.000Z',
    helpfulCount: 11,
  },
  {
    id: 'review-demo-workflow-conductor-layla',
    skillId: 'skill-workflow-conductor',
    authorId: 'layla',
    rating: 4,
    body: {
      en: 'The retry policy is explicit instead of magical. I would add queue limits for high-volume automations.',
      ar: 'سياسة إعادة المحاولة صريحة بدل أن تكون سحرية. سأضيف حدوداً للطوابير في الأتمتة عالية الحجم.',
    },
    createdAt: '2026-11-10T12:00:00.000Z',
    helpfulCount: 3,
  },
  {
    id: 'review-demo-test-weaver-nour',
    skillId: 'skill-test-weaver',
    authorId: 'nour',
    rating: 4,
    body: {
      en: 'Turns vague quality goals into executable checks. The example set is small but easy to extend.',
      ar: 'يحوّل أهداف الجودة الغامضة إلى فحوص قابلة للتنفيذ. مجموعة الأمثلة صغيرة لكنها سهلة التوسيع.',
    },
    createdAt: '2026-11-09T10:45:00.000Z',
    helpfulCount: 2,
  },
]
