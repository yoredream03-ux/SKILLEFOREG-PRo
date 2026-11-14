# Phase 0 — Project Audit (SkillForge OS V5)

**التاريخ:** 2026-11-14
**الفرع:** `main` @ `b57a83f`
**الغرض:** تدقيق المشروع الحالي قبل تحويله إلى SkillForge OS V5، وتحديد ما يُعاد استخدامه وما يجب بناؤه.
**حالة الكود:** لم يُعدَّل أي ملف تطبيقي في هذه المرحلة. التغييرات توثيقية فقط.

---

## 1. الحالة الحالية — أدلة مُتحقَّق منها

| البند | النتيجة | الدليل |
| --- | --- | --- |
| المشروع | Nova — React starter ثنائي اللغة | `package.json`, `src/App.tsx` |
| المسار | `~/Projects/ProfessionalApp` | جلسة OpenCode الحالية |
| Git | نظيف، commit واحد | `git status` = 0 تعديلات |
| typecheck | ✅ 0 أخطاء | `npm run typecheck` |
| lint | ✅ 0 تحذيرات | `npm run lint` |
| tests | ✅ 12/12 | `npm test` (3 ملفات) |
| build | ✅ ناجح (آخر بناء في المرحلة السابقة) | `dist/` = 443K، app 16KB gzip |
| Source files | 46 ملف `.ts/.tsx/.css` | 20 مكوّن React |

### ما هو موجود فعلاً

- **Stack:** React 19.3، TypeScript 5.9 (strict)، Vite 7.3، Tailwind 4.3، React Router 7.18، Lucide، Vitest 3.2.
- **4 اعتماديات وقت تشغيل فقط** — لا مكتبات حالة/رسوم/نماذج/حركة.
- **نظام تصميم:** رموز دلالية (`--background`, `--surface`, `--border`, `--foreground`, `--primary`, `--accent`, `--success`, `--danger`) بوضعين + ظلال + حركة + `prefers-reduced-motion`.
- **i18n مخصص مُحكم الأنواع:** قاموسان `en.ts`/`ar.ts` (161/159 سطراً)، `translate()` مع تعويض، `Intl` للأرقام والعملات والنسب والتواريخ، وتبديل `dir/lang` فعلي (مُختبَر).
- **مزوّدات:** `ThemeProvider` (light/dark/system + منع FOUC) و`I18nProvider` + `ErrorBoundary` + `useSEO`.
- **تخطيط عام:** `RootLayout` بـ Skip link + Navbar متجاوب + Footer.
- **مكوّنات UI:** Button, Card, Badge, Container, SectionHeading, PageHeader, Skeleton.
- **صفحات:** Home (تسويقية)، Pricing، Dashboard (بيانات وهمية بطبقة services)، 404.
- **بنية بيانات:** `services/dashboard.ts` + `hooks/useDashboard.ts` (loading/refreshing/error + AbortController) — نمط جيد يُنسخ لميزات V5.
- **توثيق:** README, ARCHITECTURE, PROJECT_CONTEXT, DEVELOPMENT_PLAN, design-system.

### ما لا يوجد (مهم)

- لا يوجد App Shell بنمط نظام تشغيل ولا Sidebar.
- لا يوجد Modal / Tabs / Input / Select / Tooltip / Toast / Progress / StarRating / EmptyState / Dropdown.
- لا يوجد Markdown renderer آمن، ولا محرر أكواد، ولا live preview.
- لا يوجد نظام XP/رتب/إنجازات، ولا Leaderboard، ولا Profiles.
- لا يوجد marketplace ولا بحث/فلاتر/فرز، ولا reviews.
- لا يوجد تخزين مركزي/مُصدَّر — `localStorage` يُستخدم فقط للمظهر واللغة.
- لا يوجد بنية بيانات للمهارات/المستخدمين/المراجعات.
- الثيم الحالي فاتح افتراضياً؛ V5 يتطلب تماً داكنًا مميزاً.

---

## 2. إعادة الاستخدام المخطط له (Preserve)

| الأصل الحالي | الاستخدام في V5 |
| --- | --- |
| Stack + إعدادات TS/Vite/ESLint/Vitest | كما هي |
| رموز التصميم والوضع الداكن والحركة | تُوسَّع (secondary/رتب/فئات) دون كسر |
| `I18nProvider` + `translate` + `Intl` | الأساس لكل النصوص الجديدة |
| `ThemeProvider` + `useLocalStorage` + `useMediaQuery` | كما هي، مع افتراضي داكن |
| `Button`, `Card`, `Badge`, `Skeleton` | تبقى، وتُضاف variants |
| `ErrorBoundary`, `RouteErrorFallback`, `useSEO` | تُعاد في كل صفحة |
| `services/http.ts` + نمط `useDashboard` | نمط تحميل/خطأ مكرر في ميزات V5 |
| `tests/test-utils.tsx` + setup | تُوسَّع لاختبارات V5 |
| `Container`/`SectionHeading`/`PageHeader` | تُستخدم في صفحات ثانوية؛ الشاشات الأساسية تستخدم AppShell |

**سيُستبدل:** الصفحة التسويقية Home وأسعار Pricing. سبب واضح: تغيّر هوية المنتج من موقع تعريفي إلى تطبيق Workspace. يبقى الأصل في Git commit `b57a83f` للرجوع.

---

## 3. تحليل الفجوة مقابل متطلبات V5

| الوحدة المطلوبة | الجاهز | المطلوب | الحجم |
| --- | --- | --- | --- |
| App Shell + Sidebar + Header | تخطيط علوي فقط | Sidebar قابل للطي، مؤشر نشط متحرك، قائمة جوال، Header | M |
| Overview Bento (8 بطاقات) | لا | 8 بطاقات + hover/glow + modal | M |
| Marketplace | لا | 24 مهارة تجريبية، بحث/فلاتر/فرز/تفاصيل/مفضلة | L |
| My Skills (Vault) | لا | مكتبة محلية + إحصاءات + إدارة | M |
| Skill Builder IDE | لا | Explorer + Editor + Preview + import/export + حفظ | L |
| Community + Profiles | لا | ملفات، Leaderboard، مراجعات، إنجازات | M |
| Rank/XP | لا | 4 رتب، XP، شارات، ترتيب | S |
| Analytics | Dashboard تجريبي بسيط | رسوم CSS/SVG + توزيعات + تسمية Demo | M |
| Settings + Data mgmt | لا | تصدير/استيراد/تصفير + تحقق | S |
| Animation system | أساس | stagger, glow, ripple, mouse glow, sidebar indicator | M |
| Design tokens V5 | جزئي | ثيم داكن مميز + ألوان فئات/رتب + aliases | S |
| i18n لكامل التطبيق | جزئي | ~400 مفتاح موزّع على ملفات مجال | M |

---

## 4. قرارات تقنية مقترحة

### 4.1 الثيم والرموز
- يُضاف `--secondary` (Violet) و`--text` كاسم بديل لـ`--foreground` (توافق المتطلب حرفياً)، مع ألوان فئات (8) وألوان رتب (4) وألوان هوية مستخدمين **مستقلة**.
- الوضع الداكن يصبح الافتراضي، ويبقى الفاتح متاحاً في Settings (لا حذف لميزة تعمل).
- الانتقال بين الثيمات عبر `transition` على المتغيرات (المتصفحات الحديثة) دون كسر `color-scheme`.

### 4.2 i18n
- تقسيم القاموس إلى وحدات مجال: `common`, `nav`, `overview`, `marketplace`, `builder`, `community`, `analytics`, `settings`.
- مفتاح `TranslationKey` يبقى اتحاداً واحداً مُشتقاً من دمج الوحدات، فيبقى التحقق النوعي ضد النقص/الزيادة.
- بيانات المهارات التجريبية ثنائية اللغة داخل البيانات (`{ en, ar }`) لأنها محتوى لا واجهة.

### 4.3 الحالة والتخزين
- `AppDataProvider` واحد reducer + Context مفصولة (compat selectors) لتقليل إعادة الرسم.
- مفاتيح تخزين مسمّاة: `skillforge:v5:*` مع `schemaVersion`.
- تصدير حزمة JSON `{ schemaVersion, exportedAt, data }`، واستيراد بتحقق يدوي صارم (بدون zod) + حدود حجم + رفض مفاتيح خطرة.
- لا أسرار ولا كلمات مرور ولا مفاتيح API في التخزين (موثّق في الكود).

### 4.4 Markdown
- **مقترح: مُعرض مخصص آمن بدون اعتماديات** (Escape أولاً ثم قواعد محدودة: عناوين، قوائم، اقتباس، كود مضمّن/مسوّر، تسويد/ميلان، روابط https فقط). يقلل الحجم والمخاطر ويُختبر ضد XSS.
- البديل المرفوض افتراضياً: `marked` + `DOMPurify` (+~50KB) — يُعتمد فقط إن طلبت دعم Markdown كامل.

### 4.5 الحركة
- CSS keyframes + `animation-delay` للـ stagger، و`transform/opacity` فقط.
- مؤشر Sidebar النشط: عنصر واحد يُحرّك بـ`translateY` حسب index (بدون مكتبة).
- Mouse-follow glow: `requestAnimationFrame` + تعطيل على `pointer: coarse` وعند `prefers-reduced-motion`.
- Modal: `<dialog>` أصلي أو overlay مع focus trap يدوي، دخول spring عبر cubic-bezier.

### 4.6 البيانات التجريبية
- 24 مهارة عبر 12 فئة، 8 منها مميزة لـOverview.
- 6 مستخدمين وهميين معلّمين `isDemo`، منهم Hakim (Gold)، Shaitan (Silver + هوية حمراء)، Khalid (Bronze + هوية بيضاء) — لإثبات فصل الهوية عن الرتبة.
- ~18 مراجعة و8 إنجازات وبيانات تحليلات 12 أسبوعاً.
- كل شاشة مجتمع/تحليلات تحمل شارة **Demo data**.

---

## 5. نماذج البيانات المقترحة (TypeScript)

```ts
type Rank = 'bronze' | 'silver' | 'gold' | 'diamond'
type SkillLevel = 'beginner' | 'intermediate' | 'advanced'
type CategoryId = 'prompt' | 'finetuning' | 'code' | 'voice' | 'vision'
                | 'labeling' | '3d' | 'rag' | 'mlops' | 'video' | 'agents' | 'automation'

interface LocalizedText { en: string; ar: string }

interface Skill {
  id: string; slug: string
  name: LocalizedText; tagline: LocalizedText; description: LocalizedText
  category: CategoryId; version: string
  authorId: string; tags: string[]
  rating: number; reviewCount: number; usageCount: number
  level: SkillLevel; verified: boolean; featured: boolean; trending: boolean
  compatibility: string[]; requirements: string[]; install: string
  content: string            // SKILL.md (Markdown)
  updatedAt: string          // ISO
  isDemo: boolean
  ownedByUser?: boolean
}

interface UserProfile {
  id: string; handle: string
  displayName: string; bio: LocalizedText
  identityColor: string      // مستقل عن الرتبة
  rank: Rank; xp: number; reputation: number
  achievements: string[]; publishedSkills: number
  isDemo: boolean
}

interface Review {
  id: string; skillId: string; authorId: string
  rating: 1|2|3|4|5; body: string; createdAt: string
  helpfulCount: number; isDemo: boolean
}

interface WorkspaceFile {
  id: string; skillId: string; name: string
  parentId: string | null; kind: 'file' | 'folder'
  content: string; updatedAt: string
}

interface Achievement { id: string; name: LocalizedText; description: LocalizedText; xp: number }

interface PersistedState {
  schemaVersion: 1
  preferences: { theme: 'dark'|'light'|'system'; locale: 'en'|'ar' }
  profile: { xp: number; reputation: number; rank: Rank }
  library: { saved: string[]; favorites: string[]; progress: Record<string, number> }
  skills: Skill[]                 // المُنشأة/المعدّلة محلياً
  workspace: Record<string, WorkspaceFile[]>
  reviews: Review[]
  achievements: string[]
}
```

**عتبات الرتب المقترحة:** Bronze 0–999، Silver 1000–2499، Gold 2500–5999، Diamond Elite ≥6000 XP. (تُختبر في `tests/rank.test.ts` لاحقاً.)

---

## 6. خريطة المسارات المستهدفة

| المسار | الشاشة | ملاحظة |
| --- | --- | --- |
| `/` | Overview | Bento Grid (يحل محل Home التسويقية) |
| `/marketplace` | AI Marketplace | lazy |
| `/my-skills` | My Skills | lazy |
| `/builder` , `/builder/:skillId` | Skill Builder | lazy، ملفات محلية |
| `/community` , `/community/:handle` | Community + Profiles | lazy |
| `/analytics` | Analytics | lazy |
| `/settings` | Settings + Data management | lazy |
| `/profile` , `/notifications` , `/help` | ثانوية | ضمن App Shell |
| `/dashboard` | → redirect `/` | توافق مع الرابط القديم |
| `*` | 404 | يبقى |

النظام الحالي `/pricing` سيُزال عند استبداله في المرحلة 2 (متاح في Git).

---

## 7. البنية المستهدفة للملفات

```
src/
├── app/            AppShell, Sidebar, Topbar, MobileNav, providers
├── features/
│   ├── overview/   BentoGrid, SkillCard, RankCard, XpBar
│   ├── marketplace/ filters, grid, detail modal
│   ├── library/    vault, saved, owned
│   ├── builder/    explorer, editor, preview, toolbar
│   ├── community/  profiles, leaderboard, reviews, achievements
│   ├── analytics/  charts, distributions
│   └── settings/   preferences, data management
├── components/ui/  + Modal, Tabs, Input, Select, Progress, Tooltip, Toast, EmptyState, StarRating
├── data/           seed skills/users/reviews/achievements + summaries
├── lib/            markdown, validation, rank, storage, format
├── store/          AppDataProvider, selectors
├── styles/         tokens-v5.css (أو توسيع index.css)
└── types/          domain models
tests/              rank, storage-import, markdown-xss, marketplace, builder, i18n-parity, rtl
```

---

## 8. المخاطر والتخفيف

| الخطر | التخفيف |
| --- | --- |
| اتساع النطاق | تنفيذ مراحلي مع بوابة قبول لكل مرحلة |
| تضخم القاموس | تقسيمه إلى وحدات مجال مع اتحاد مفاتيح واحد |
| حجم البيانات التجريبية في الحزمة | فصل الملخصات عن محتوى SKILL.md الكامل وتحميله مع مسار Marketplace |
| أداء الهاتف (blur/ظلال) | تقليل blur على الشاشات الصغيرة، تعطيل mouse glow، transform فقط |
| XSS عبر Markdown/الاستيراد | Escape + allowlist + اختبارات حقن + تحقق استيراد |
| فقدان أعمال Nova | فرع جديد + commit مرجعي + عدم حذف قبل الاستبدال |
| مساحة/ذاكرة Termux | لا اعتماديات جديدة في المراحل 1–8 إن أمكن |

---

## 9. بوابة قبول المرحلة 1 (المقترحة)

1. AppShell + Sidebar (طي/فتح، مؤشر نشط، قائمة جوال) يعملان على 360px وسطح المكتب.
2. الرموز الجديدة موجودة وقابلة للاستخدام: `bg-surface`, `text-text`, `bg-secondary`, ألوان فئات/رتب.
3. `theme` افتراضي داكن مع إمكانية الفاتح، و`locale` يبدّل الاتجاه بلا كسر.
4. `npm run typecheck && npm run lint && npm test && npm run build` كلها ناجحة.
5. لا أزرار غير وظيفية: عناصر التنقل فقط (بقية الصفحات placeholders معلّمة بوضوح "Phase N").

---

## 10. قرارات تحتاج موافقتك قبل المرحلة 1

1. **مكان التنفيذ:** تطوير داخل نفس المشروع على فرع `feat/skillforge-os-v5` (موصى به) — أم مشروع منفصل للحفاظ على Nova؟
2. **صفحات Nova التسويقية:** إزالتها عند بناء Overview (موصى به، Git يحفظها) أم الإبقاء على `/pricing`؟
3. **Markdown:** مُعرض مخصص آمن بدون اعتماديات (موصى به) أم `marked` + `DOMPurify`؟
4. **الوضع الفاتح:** الإبقاء عليه كخيار (موصى به) أم داكن فقط؟
5. **بيانات المجتمع:** اعتماد الأسماء Hakim/Shaitan/Khalid كبيانات **تجريبية معلّمة** فقط (موصى به) — لا إحصاءات مجتمع حقيقية.

بانتظار `CONTINUE` للبدء في المرحلة 1.
