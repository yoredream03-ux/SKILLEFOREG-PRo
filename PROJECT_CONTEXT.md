# PROJECT_CONTEXT.md

> **المرجع المركزي للمشروع.** اقرأه أولاً في كل جلسة OpenCode جديدة قبل أي تعديل.
> **آخر تحديث:** 2026-11-23 — المرحلة 8 وتدقيق QA مكتملان على فرع `feat/skillforge-os-v5`.
> التقرير النهائي: [`docs/final-report.md`](./docs/final-report.md).
> فحص الجهاز اليدوي: [`docs/device-qa-checklist.md`](./docs/device-qa-checklist.md).
> نتائج تدقيق QA: [`docs/qa-audit-results.md`](./docs/qa-audit-results.md).

---

## 0. هوية المنتج

**SkillForge OS V5 — AI Skills Marketplace & Creation Workspace**

منصة تشغيل متكاملة لاكتشاف مهارات الذكاء الاصطناعي ونشرها وتنظيمها وتقييمها وإدارتها، بواجهة
مستوحاة من أنظمة التشغيل: Sidebar تفاعلي، Bento Grid، IDE Workspace داخل المتصفح، نظام رتب وسمعة،
وتحليلات — بالعربية والإنجليزية مع RTL كامل.

- **البداية:** المشروع كان `Nova` (starter ثنائي اللغة) في commit `b57a83f`.
- **القرار:** V5 يُبنى فوق أسس Nova (Stack، i18n، Theme، التوكنز، المكوّنات، الاختبارات).
- **الآن:** المراحل الثماني مكتملة. V5 local-first بالكامل: شل، Bento، سوق، مكتبة، Builder، مجتمع،
  تحليلات، إعدادات — مع RTL/LTR وحركة تحترم تقليل الحركة. لا backend/auth/payments.
- **المرجع التفصيلي:** [`docs/phase-0-audit.md`](./docs/phase-0-audit.md) · [`docs/final-report.md`](./docs/final-report.md).

الصفحات الحقيقية الآن: **Overview**، **Marketplace**، **My Skills**، **Builder**، **Community**،
**Analytics**، **Settings**، **Profile**، وملفات المنشئين `/community/:profileId`. مسارا
Notifications/Help صفحتان نائبتان **خارج مراحل التسليم الثماني** ومعلّمتان بـ `Roadmap · Planned`؛
الصفحات التسويقية القديمة (`HomePage`, `PricingPage`, `DashboardPage`) ما زالت في الكود لكنها
**خارج التوجيه** وتبقى اختباراتها خضراء حتى إزالتها.

---

## 1. بيئة التشغيل (Termux / Android)

| العنصر | القيمة |
| --- | --- |
| الجهاز | Android 13 — arm64-v8a |
| Termux | googleplay.2026.10.09 (مهجور رسمياً؛ F-Droid لاحقاً) |
| Node.js / npm | v24.17.0 / 11.17.0 |
| Git / OpenCode | 2.54.0 / v2.3.0 |
| المسار | `~/Projects/ProfessionalApp` |
| المساحة الحرة | ~54 GB |
| قيود | لا sudo، لا Docker، لا حاسوب؛ أولوية لخفة الذاكرة |

---

## 2. التقنيات (ثابتة ما لم يُذكر خلاف ذلك)

React 19.3 · TypeScript 5.9 (strict) · Vite 7.3 · Tailwind 4.3 · React Router 7.18 · Lucide 1.73 ·
Vitest 3.2 + Testing Library + jsdom · ESLint 9 (flat) + jsx-a11y + react-hooks.

**قاعدة:** لا اعتماديات جديدة إلا بضرورة موثّقة هنا. لا مكتبات حركة/رسوم/حالة/نماذج/أيقونات إضافية.

---

## 3. الحالة الحالية (V5 — Phase 8 + تقوية Phase 2)

| البند | القيمة |
| --- | --- |
| الفرع | `feat/skillforge-os-v5` |
| الأساس | `f668623` (توثيق Phase 8) فوق `f599102` (Phase 7) فوق `7a21ea5` (Phase 6) فوق `5412d6b` (Phase 5) فوق `5bde7ab` (Phase 4) فوق `1facb7c` (Phase 3) فوق `75fe221` (Phase 2) فوق `2b03c5b` (Phase 1) فوق `e604a66` (Phase 0) |
| شجرة العمل | تحضير الإصدار + Capacitor/Android (2026-12-04) — **غير مُودعة بعد** |
| اعتماديات | 6 runtime / 19 dev — Capacitor 8.6.3 + `tar` override آمن |
| typecheck | ✅ 0 أخطاء |
| lint | ✅ 0 تحذيرات/أخطاء (مع استثناء `android/**` المولّد) |
| tests | ✅ 206/206 في 30 ملفاً |
| build | ✅ CSS 76.01KB (13.07KB gzip) · app JS 362.13KB (94.55KB gzip) · vendor 314.91KB (100.23KB gzip) |
| prod preview | ✅ فحص آلي: 15 مساراً + 3 أصول → HTTP 200 (`sweep-failures:0`) |
| Android APK | ✅ `app-debug.apk` 4.6MB · `com.skillforge.os` · minSdk 24/target 36 · v2 signature · zipalign ✅ |
| بوابة التحقق | `npm run verify` = typecheck + lint + test + audit:contrast + build |
| npm audit | ✅ 0 vulnerabilities (بعد `overrides.tar = ^8.1.2`) |

### ما أُنجز في تقوية Phase 2 (MP-200–MP-205)

- **MP-200 — خط الأساس:** أُعيد تشغيل typecheck/lint/الاختبارات والبناء فوق `f668623` قبل أي تعديل، ثم قيس الأثر بعد كل حزمة.
- **MP-201 — موثوقية التخزين:** `saveAppData` و`saveBuilderWorkspace` يعيدان `boolean`. المخزن يعرض
  `saveStatus` و`lastSavedAt` و`loadStatus` و`recoveryRaw` و`retrySave` و`replaceData` و`resetData`
  و`dismissLoadWarning`. حالات التحميل `ok | empty | corrupt | version`، وتُحفظ الحمولة التالفة/غير
  المدعومة في `APP_DATA_RECOVERY_KEY` و`BUILDER_RECOVERY_KEY` ولا تُستبدل عند أول تركيب.
- **شريط تخزين عام:** `src/app/StorageBanner.tsx` يظهر في كل المسارات عند فشل الحفظ أو وجود نسخة
  استرداد، مع إعادة المحاولة والتصدير والإغلاق.
- **MP-203 — تقوية الاستيراد:** حد 5MB للملف، 50 مهارة محلية، 200k لمحتوى المهارة، 100 مراجعة محلية،
  وحدود للنصوص/الوسوم/المتطلبات/المعرّفات. رفض صارم للتكرارات وتعريفات المكتبة المجهولة والتقدم خارج
  0–100 والتعديلات غير الصالحة وتعريفات المراجعات المتعارضة، مع عرض اسم الملف وحجمه قبل التأكيد.
- **MP-202 — النسخ الاحتياطي والاستعادة:** `lib/backup.ts` يسرد/يقرأ/يحذف اللقطات ويبقي أحدث ثلاث.
  الإعدادات فيها بطاقة «Local backups» لاستعادة/حذف/حذف الكل، والمنشئ فيه «Draft backups» بالمثل.
  الاستعادة تتحقق أولاً، تحفظ نسخة أمان من الحالة الحالية، ثم تستبدل، مع تراجع فوري.
- **MP-204 — التوثيق والبوابة:** أُضيف `npm run verify`، وحُدّث README وARCHITECTURE (كان يصف Nova
  القديمة) وهذا الملف والتقرير النهائي وتدقيق QA بأرقام حقيقية. تقرير الإغلاق:
  `docs/phase-2-completion.md`.
- **MP-205 — QA على جهاز:** نُفّذ ما هو ممكن آلياً: فحص معاينة الإنتاج أعاد HTTP 200 لـ15 مساراً
  (بما فيها `/copy` و`/dashboard` ومسار 404 داخل التطبيق) وللأصول الثلاثة. بنود الجهاز الحقيقي
  (TalkBack · 360px البصري · انعكاس RTL المرئي · دقة اللمس · الحافظة الفعلية · التباين على الشاشة ·
  تقليل الحركة على مستوى النظام) ما زالت `NOT TESTED` في `docs/device-qa-checklist.md`.
- **إصلاحات ما بعد الفحص:** حجم النسخة الاحتياطية يُحسب UTF-8 بايت بدل عدد المحارف؛ فشل حذف النسخة
  يعرض رسالة حذف صحيحة بدل «نسخة تالفة»؛ حذف نسخة واحدة أو «حذف الكل» يتطلب تأكيداً، ويعيد عدد ما
  حُذف فعلاً ليُبلّغ عن الفشل الجزئي بدل ادعاء النجاح.
- **اختبارات جديدة (30):** `import-hardening` (11) · `storage-recovery` (8، منها StrictMode) ·
  `backup-restore` (4، منها إلغاء الحذف) · `backup` (5، منها حجم UTF-8 وعدّ الحذف الجزئي) ·
  اختبار حجم زائد واسم ملف في `analytics-settings` · أربعة اختبارات نسخ مسودات في `builder`
  (منها إلغاء الحذف).

### تحضير الإصدار + Android (2026-12-04)

- **اتساق البيانات:** `resolveProfile` يحسب `publishedSkills` من المهارات المرئية فعلاً (بما فيها
  المنشورة محلياً)، والمهارات المنشورة من المنشئ تحمل `isDemo: false`.
- **مزامنة التبويبات:** `AppDataProvider` و`useBuilderWorkspace` يستمعان إلى `storage` ويتبنّيان
  تغييرات تبويب آخر دون الكتابة فوقها. اختبارات جديدة في `tests/cross-tab-sync.test.tsx`.
- **أمان النشر:** CSP (مع hash السكربت المضمّن)، `X-Frame-Options: DENY`، HSTS، COOP،
  `nosniff`، Referrer/Permissions Policies في `public/_headers` و`vercel.json`.
- **الهوية:** أيقونات PWA (192/512/maskable/apple-touch)، أيقونات Android التكيفية، وشاشات
  بدء داكنة بهوية SkillForge بدل شعار Capacitor/Nova.
- **Capacitor 8.6.3:** `capacitor.config.ts` + مشروع `android/` (`com.skillforge.os`, minSdk 24,
  target 36). سكربت `scripts/build-android.sh` يبني الويب ويزامن ثم يبني APK، ويكتشف AAPT2
  aarch64 تلقائياً في Termux.
- **التحقق من APK:** `app-debug.apk` (4.6MB) موقّع v2 ومحاذى zipalign، و`aapt dump badging`
  يؤكد `launchable-activity='com.skillforge.os.MainActivity'`.
- **CI:** `.github/workflows/ci.yml` (typecheck/lint/test/contrast/build) و
  `.github/workflows/android.yml` (بناء APK على Ubuntu + رفعه كـ artifact).
- **التبعيات:** `overrides.tar = ^8.1.2` يعالج تحذير `node-tar` العالي؛ `npm audit` = 0.
- **Git:** الفرع المحلي 14+ commit بلا upstream. `origin/main` (`eba9b3a`) تاريخ غير مرتبط
  (README بسطر واحد)، لذا الدفع يحتاج قراراً صريحاً (force-push أو فرع جديد/PR). لم يُنفّذ أي
  push/reset/حذف.
- **المتبقي:** لمسة تأكيد التثبيت على الجهاز، بنود QA الحقيقية (TalkBack/360px/RTL المرئي/الحافظة)،
  وقرار نشر GitHub/Cloudflare.

### ما أُنجز في Phase 8

- **`tests/qa.test.tsx` (29 اختباراً)**: فحص كل مسار (13 مساراً بالعربية والإنجليزية) لوجود `h1` واحد وأسماء وصولية لكل زر/رابط،
  حبس التركيز داخل Modal واستعادته، بقاء التفضيلات/اللغة/المكتبة بعد إعادة تركيب كامل، وصدق
  الصفحات النائبة.
- **عناوين Markdown**: `headingOffset` في `MarkdownView` يمنع `h1` ثانياً في معاينة Builder وتفاصيل
  المهارة (‎+1 و‎+2).
- **Modal focus trap**: استُبعد زر الخلفية `tabIndex={-1}` من العناصر القابلة للتركيز، فأصبح أول
  تركيز على زر إغلاق مرئي.
- **Tabs في RTL**: ArrowRight/ArrowLeft يتبعان اتجاه المستند.
- **تباين الوضع الفاتح**: خُفّضت إضاءة توكنز الفئات (L=0.50)، و`success` (0.52)، و`warning` (0.62)،
  وألوان الهوية النصية (0.52/0.46)، وشارة التحذير إلى `amber-700` — لتحقيق AA على النص الصغير.
- **تسمية صادقة**: Notifications/Help بلا رقم مرحلة (`Roadmap · Planned` + شارة `Planned` في
  الشريط الجانبي)، وعدّاد الخطة 8/8 — لأنهما خارج مراحل التسليم فعلاً.
- **التقرير النهائي**: `docs/final-report.md` يوثّق ما يعمل / ما هو Demo / ما يحتاج backend / ما لم يُختبر.
- **تدقيق QA**: `docs/qa-audit-results.md` يسجّل جدول PASS/FAIL والأدلة والإصلاحات وما يحتاج جهازاً.

### ما أُنجز في Phase 7 (ملخص)

- **Stagger منضبط**: 80ms لبطاقات Overview، 50ms للسوق/مكتبتي، 60ms لملفات المجتمع، و100/200ms
  لبطاقات التحليلات — بقيم منطقية بلا انتظار طويل.
- **Header blur drop**: الترويسة اللاصقة تنتقل من شفافية خفيفة إلى `glass` كامل + ظل بعد تمرير 6px،
  عبر `data-scrolled` وتحديث rAF؛ على الجوال تبقى سطحاً صلباً بلا blur.
- **Sidebar slide**: drawer الجوال ينزلق من الحافة المنطقية (`start`) مع keyframes مستقلة لـ LTR وRTL،
  بينما يستمر مؤشر القائمة الزجاجي في الانزلاق بين العناصر.
- **Ripple**: موجة CSS خفيفة على كل `Button`/`ButtonLink` عند الضغط، تُعطّل كلياً مع reduced motion.
- **Theme transition**: تبديل المظهر يضيف `theme-transition` لـ `<html>` لمدة 360ms ويتلاشى
  الألوان/الأسطح بسلاسة، مع تجاهل ذلك إن كان تقليل الحركة مفعّلاً.
- **Pointer glow (rAF)**: توهج شعاعي يتبع المؤشر على الشاشات الدقيقة فقط، يحدّث CSS variables مباشرة
  بلا أي re-render، ولا يُركّب listener أصلاً على `pointer: coarse` أو مع تقليل الحركة.
- **Reduced motion أعمق**: فئات `motion-lift`/`motion-lift-lg`/`motion-pop`/`motion-tilt` تُصفّر
  التحويلات عند التمرير/الضغط، وتُلغى الموجة، مع بقاء قاعدة CSS العامة للمدة.
- **جوال أخف**: ظلال أصغر تحت 768px، وإزالة blur من الترويسة/الـ modal overlay على الشاشات الصغيرة،
  و`overflow-x: clip` على `html/body` كحماية من التمرير الأفقي دون كسر sticky.
- **RTL**: drawer وحركات الأيقونات والـ dropdown لا تعتمد على يسار/يمين، و`dir` يتبدّل فورياً.
- **الأداء**: لا state في تتبّع المؤشر، وscroll listener واحد بـ rAF، وزيادة الحزمة محدودة
  (+1.30KB JS / +2.84KB CSS قبل gzip).
- **2 اختبار جديد (101/101)**: `data-scrolled` بعد التمرير، واحترام بيئة reduced-motion وغياب glow.

### ما أُنجز في Phase 6 (ملخص)

- **AnalyticsPage** محلية بالكامل: 6 مؤشرات (الخبرة، السمعة، المنشور، المحفوظ، الخزنة، متوسط التقييم)،
  ونشاط حديث من المراجعات والمهارات المنشورة بطوابع زمنية حقيقية.
- **ثلاثة رسوم بلا مكتبات**: اتجاه مراجعات محلي لآخر **12 أسبوعاً** (تجميع UTC)، توزيع فئات المكتبة
  المحفوظة بأشرطة CSS، وهيستوغرام تقييمات 1–5 من كل مراجعات المساحة.
- **حالات صادقة**: الرسوم الفارغة تعرض سبباً واضحاً بدل بيانات وهمية؛ المراجعات التجريبية معلّمة.
- **SettingsPage**: المظهر (داكن/فاتح/النظام)، اللغة (EN/AR مع RTL فوري)، والحركة (اتّباع النظام/
  تقليل) عبر `MotionProvider` جديد يطبّق `data-reduce-motion` ويحترمه `useCountUp` وCSS.
- **إدارة البيانات**: تصدير JSON كامل لمساحة العمل، استيراد بتحقق صارم (فارغ/JSON/إصدار/شكل) لا
  يغيّر الحالة عند الفشل، وتصفير بتأكيد Modal يعيد الافتراضيات ويمسح مسودات المنشئ مع إبقاء تفضيلات
  المظهر واللغة.
- **المخزن**: إجراءا `data/replace` و`data/reset`، ودالتا `exportAppData` و`validateAppDataImport`
  مع فحص كامل للمهارات المحلية والمراجعات والمعرّفات قبل القبول.
- **i18n**: قاموسا `analytics/{en,ar}` و`settings/{en,ar}` كاملان، وتحديث عدّاد المراحل إلى 6.
- **11 اختباراً جديداً (99/99)** تشمل حدود الأسابيع، الهيستوغرام، رفض الملفات التالفة/إصدار خاطئ/
  مهارة ناقصة، تصدير→استيراد كامل، التفضيلات الفورية، والتصفير بتأكيد.

### ما أُنجز في Phase 5 (ملخص)

- ملفات 6 منشئين + لوحة ترتيب XP + ملف محلي حي `/profile` و`/community/:profileId` مع 404 صادق.
- مراجعات 1–5 بنص إلزامي، مراجعة واحدة لكل مؤلف/مهارة، Helpful محلي، وحفظ دفاعي في المخزن.
- إنجازات محلية مبنية على النشر/الحفظ/الخزنة/المراجعات + شارات تجريبية معلّمة.
- 13 اختباراً جديداً (88/88) تشمل رفض المراجعة الفارغة وحساب المتوسط.



### ما أُنجز في Phase 4 (ملخص)

- **Skill Builder IDE** بثلاثة ألواح: Explorer (مجلدات/ملفات مع حماية `SKILL.md`)، Editor (أرقام أسطر،
  بحث داخلي، `Ctrl/Cmd+S`، نموذج تفاصيل ثنائي اللغة)، وPreview حي.
- **حفظ = نشر محلي** عبر `skill/localPublish` بمُعرّف `local-<builderId>`، وإزالة نشر مع تنظيف المكتبة.
- **Markdown آمن** بمحلل توكنات بلا اعتماديات، بلا `dangerouslySetInnerHTML`، وقائمة سماح للروابط.
- **استيراد/تصدير فعليان** (JSON للمساحة + Markdown للملفات) بتحقق صارم لا يغيّر الحالة عند الفشل.
- 16 اختباراً جديداً (75/75) تشمل XSS واستيراداً غير صالح.

### ما أُنجز في Phase 2 (ملخص)

- **12 فئة معتمدة** (`prompt, finetuning, code, voice, vision, labeling, 3d, rag, mlops, video, agents, automation`)
  و**6 هويات لونية** منفصلة تماماً عن الرتب، مع تحقق من صدور كل التوكنز في CSS الإنتاج.
- **نماذج النطاق** في `src/types/domain.ts`: `Skill`, `UserProfile`, `Rank`, `CategoryId`, `IdentityColor`.
- **8 مهارات تجريبية ثنائية اللغة** + **6 ملفات منشئين** (Hakim Gold/violet، Shaitan Silver/crimson،
  Khalid Bronze/ivory…) وكلها `isDemo`.
- **رتب/XP**: Bronze 0–999 · Silver 1000–2499 · Gold 2500–5999 · Diamond Elite ≥6000، والرتبة **مشتقة**
  من XP دائماً، مع `rankProgress` ونسبة وشريط واختبارات حدود.
- **مخزن واحد مُصدَّر** `skillforge:v5:data` بـ `schemaVersion: 1`: مكتبة (saved/favorites/progress)،
  تعديلات لكل مهارة، حذف قابل للاستعادة، و`localSkills` جاهزة للمرحلة 4. القراءة دفاعية: JSON تالف
  أو إصدار مختلف أو معرّفات مجهولة تُهمَل بأمان.
- **OverviewPage**: Bento متجاوب = RankCard + LeaderboardCard + LibraryCard + 8 SkillCards.
- **تفاعلات حقيقية فقط**: فتح تفاصيل (Modal بلوحة مفاتيح + Escape)، إضافة/إزالة من المكتبة،
  تعديل وحذف للمهارات المملوكة مع تأكيد + Toast + Undo. **لا زر BUILD وهمي** قبل المرحلة 4.
- **حركة CSS/React فقط**: hover lift + glow ديناميكي + fade-up متدرج + XP count-up، مع احترام
  `prefers-reduced-motion` (والاختبارات تفعّله فتستقر الأرقام فوراً).
- **i18n**: قاموس `overview/{en,ar}.ts` كامل مع RTL، وتنسيق أرقام/تواريخ/compact عبر `Intl`.
- **بنية اختبار**: `renderApp` عبر `MemoryRouter + useRoutes` + `AppProviders` مشتركة، و`userEvent`
  بـ `delay: null` و`testTimeout` أوسع لبيئة الهاتف.

### ما أُنجز في Phase 1 (ملخص)

- App Shell داكن افتراضي (فاتح اختياري) + Sidebar متحرك قابل للطي + Topbar + Drawer جوال بـ Escape.
- 10 مسارات + redirect `/dashboard` → `/` + 404، وقاموس شل EN/AR مُتحكم النوع.
- 9 مكوّنات UI قابلة لإعادة الاستخدام مع أسماء وصول وقفل تركيز.

### ما يمكن البناء عليه فوراً

- `AppProviders` (`Theme` + `Motion` + `I18n` + `AppData` + `Toast`) — تستخدمها `main.tsx` والاختبارات معاً.
- `useAppData` / `useAppActions`: `skills`, `profile`, `savedIds`, `saveStatus`, `loadStatus`, `recoveryRaw`, `toggleLibrary`, `saveSkill`, `deleteSkill`, `restoreSkill`, `restoreAllSkills`, `retrySave`, `replaceData`, `resetData`, `dismissLoadWarning`.
- `lib/backup.ts`: `writeTimestampedBackup` / `listTimestampedBackups` / `readTimestampedBackup` / `deleteTimestampedBackup` / `removeTimestampedBackups` بحد ثلاث لقطات.
- `lib/rank.ts` و`lib/taxonomy.ts` كمصدر واحد للرتب والفئات والهويات والمستويات.
- `resolveSkills` / `resolveProfile` / `parseAppData` + `exportAppData` / `validateAppDataImport` — نقل بيانات آمن.
- `SkillCard`, `SkillDetailModal`, `EditSkillModal`, `DeleteSkillModal`, `Toast`, `Textarea`, `Button variant="danger"`.
- `features/marketplace/filterSkills.ts` (تجميع/فرز نقي ومُختبر) و`useDebouncedValue` لحالات البحث.
- `lib/download.ts` لتصدير Markdown/JSON محلياً، و`MarketplacePage`/`MySkillsPage`/`BuilderPage` كأنماط صفحات جاهزة.
- `features/builder/builderStore.ts` — دوال نقية لمجلدات/ملفات المهارة، تحقق JSON صارم، وتحويل المسودة إلى `Skill`.
- `components/ui/MarkdownView.tsx` + `lib/markdown.ts` — مُعرض Markdown آمن قابل لإعادة الاستخدام في Community/Reviews.
- `publishLocalSkill` / `removeLocalSkill` من `useAppActions` — إدارة مهارات المنشئ المنشورة محلياً.
- `lib/reviews.ts` (دمج/متوسط/تحقق/إنشاء/helpful) و`lib/achievements.ts` (شارات + تقدم محلي) — دوال نقية قابلة لإعادة الاستخدام.
- `lib/analytics.ts` (أسابيع/هيستوغرام/فئات) — حسابات نقية قابلة لإعادة الاستخدام في أي تقرير.
- `useMotion` / `MotionProvider` — تفضيل حركة موحّد يحترمه CSS و`useCountUp`.
- `components/motion/PointerGlow.tsx` + فئات `.topbar`/`.drawer-panel`/`.btn-ripple`/`.motion-*` في CSS — طبقة حركة موحّدة وقابلة لإعادة الاستخدام.
- `ReviewList` / `ReviewComposer` لإعادة استخدام المراجعات في أي صفحة، و`ProfilePage` كنمط لملفات المنشئين.
- `routes.tsx` كمصدر واحد للمسارات (يستخدمه التطبيق والاختبارات) و`tests/test-utils.tsx`.

---

## 4. هيكل الملفات الحالي

```
config/  tsconfig + eslint
docs/    design-system.md · phase-0-audit.md
public/  favicon · manifest · robots · og-cover
src/
  app/      AppShell · Sidebar · Topbar · StorageBanner · Brand · navigation.ts · routes.tsx · providers.tsx
  components/{ui,layout,sections,dashboard,feedback,motion}
  data/     demo.ts (6 ملفات) · skills.ts (24 مهارة × 12 فئة) · reviews.ts (8 مراجعات تجريبية)
  features/overview/  OverviewPage · SkillCard · RankCard · XpBar · LeaderboardCard · LibraryCard
                      · SkillDetailModal (يشمل المراجعات) · EditSkillModal · DeleteSkillModal
  features/marketplace/  MarketplacePage · filterSkills.ts (تصفية/فرز نقي)
  features/library/      MySkillsPage (Owned/Saved/Vault)
  features/builder/      BuilderPage · EditorPanel · PreviewPanel · builderStore.ts (دوال نقية + تحقق + استرداد) · useBuilderWorkspace.ts (حالة حفظ/تحميل)
  features/community/    CommunityPage · ProfilePage · ReviewList (ReviewList + ReviewComposer) · achievementIcons.ts
  features/analytics/    AnalyticsPage (مؤشرات + ثلاثة رسوم CSS/SVG)
  features/settings/     SettingsPage (مظهر/لغة/حركة + تصدير/استيراد/تصفير)
  hooks/    useI18n · useTheme · useMotion · useLocalStorage · useMediaQuery · useSEO · useDashboard · useCountUp · useDebouncedValue
  layouts/  RootLayout (legacy, unrouted)
  lib/      i18n · markdown.ts (محلل آمن) · reviews.ts · achievements.ts · analytics.ts · backup.ts (لقطات/استعادة) · clipboard.ts · download.ts · date.ts · text.ts · theme · motion · rank.ts · taxonomy.ts · content.ts · env.ts · utils.ts
  lib/i18n/ shell/{en,ar}.ts · overview/{en,ar}.ts · marketplace/{en,ar}.ts · library/{en,ar}.ts · builder/{en,ar}.ts · community/{en,ar}.ts · analytics/{en,ar}.ts · settings/{en,ar}.ts
  pages/    PlaceholderPage · NotFoundPage · HomePage/PricingPage/DashboardPage (legacy, unrouted)
  services/ http.ts · dashboard.ts
  store/    appData.ts · AppDataProvider.tsx · keys.ts
  styles/   index.css (توكنز V5 + motion utilities + reduced-motion يدوي)
  types/    domain.ts
tests/      206 اختباراً في 30 ملفاً: qa · shell · overview · marketplace · library · builder · builder-store · builder-backups · markdown · reviews · community · analytics · workspace-import · analytics-settings · import-hardening · storage-recovery · backup · backup-restore · rank · appData · i18n · tabs · star-rating · copy-text · clipboard · date · text · cross-tab-sync + legacy suites
```

**البنية المستهدفة لـ V5** (app/features/data/store/types) موثّقة في `docs/phase-0-audit.md §7`.

---

## 5. القرارات المعمارية السارية

| القرار | السبب |
| --- | --- |
| Tailwind v4 CSS-first عبر `@theme inline` | رموز دلالية، لا ملف إعداد ضخم |
| Dark بالكلاس + سكربت مبكر في `index.html` | لا وميض، تفضيل المستخدم يتقدّم على النظام |
| i18n مخصص مُحكم الأنواع | حجم صغير + فشل البناء عند نقص مفتاح |
| React Router 7: `createBrowserRouter` في التطبيق، `MemoryRouter + useRoutes` في الاختبارات | اختبارات jsdom تفشل مع Data Router بسبب AbortSignal في Node 24؛ السلوك المختبر متطابق |
| مخزن واحد `skillforge:v5:data` مع `schemaVersion` + قراءة دفاعية | تصدير/استيراد نظيف لاحقاً، ولا انهيار من بيانات تالفة |
| الرتبة مشتقة من XP والهوية لون منفصل | Hakim يبقى بنفسجي حتى لو تغيّرت رتبته؛ لا خلط دلالي |
| حذف المهارة = override وليس إزالة فيزيائية | Undo فوري + استعادة جماعية دون فقدان التعديلات |
| كل زر ظاهر يعمل فعلاً | لا إجراءات وهمية؛ BUILD أصبح حقيقياً في Phase 4 عبر المنشئ |
| التصفية/الفرز دوال نقية في `filterSkills.ts` | كل تركيبة قابلة للاختبار دون DOM، والسوق لا يكرر منطق Overview |
| المفضلة (Vault) منفصلة عن المحفوظ (Library) | نجمة = مجموعة سريعة، إشارة مرجعية = مكتبة؛ لا خلط بين المفهومين |
| تنزيل SKILL.md عبر Blob محلياً | ميزة حقيقية تعمل دون backend، مع رسالة فشل صادقة عند غياب الدعم |
| المنشئ يخزّن مجلدات مهارات في `skillforge:v5:builder:workspace` منفصلاً عن المخزن الرئيسي | مساحة تحرير كبيرة ومعزولة، والمسودة لا تظهر في السوق قبل الحفظ الصريح |
| `SKILL.md` عقد نشر محمي (لا يُعاد تسميته أو حذفه) | يضمن أن كل مهارة قابلة للنشر ومعاينتها متوقعة |
| الحفظ الصريح ينشر نسخة `local-<id>` في `localSkills` | فصل واضح بين «مسودة تتغير» و«مهارة محفوظة» مع ظهور فوري في السوق |
| Markdown عبر شجرة توكنات + React nodes، بلا `dangerouslySetInnerHTML` | استحالة حقن HTML/سكربتات؛ HTML الخام يظهر كنص خامل |
| قائمة سماح للروابط: `http(s)`/`mailto`/`/`/`#` ورفض `//` | منع `javascript:`/`data:`/الروابط البروتوكولية النسبية |
| استيراد JSON فقط بتحقق صارم واستبدال كامل | توقع واضح، وملف غير صالح لا يمس الحالة الحالية |
| `maxWorkers: 2` و`testTimeout: 60000` | كتالوج 24 بطاقة ثقيل على هاتف Termux؛ يمنع تقلّب الاختبارات |
| تحميل الصفحات eager الآن و`lazy` مؤجل لمراحل الصفحات الحقيقية | لا فائدة من تقسيم صفحات نائبة صغيرة؛ يتجنب تعقيد Suspense مبكراً |
| طبقة `services/` منفصلة | استبدال البيانات الوهمية بـ API دون لمس الواجهة |
| `manualChunks` وظيفي | vendor مستقر وقابل للتخزين المؤقت |
| لا مكتبات إضافية | أداء الهاتف + قابلية الصيانة |

### مقترحات V5 بانتظار الموافقة (Phase 0 §10)

1. التطوير على فرع `feat/skillforge-os-v5` داخل نفس المشروع **(موصى به)**.
2. إزالة الصفحات التسويقية عند بناء Overview **(موصى به)**.
3. مُعرض Markdown مخصص آمن بدون اعتماديات **(موصى به)**.
4. إبقاء الوضع الفاتح كخيار مع جعل الداكن افتراضياً **(موصى به)**.
5. Hakim/Shaitan/Khalid بيانات تجريبية معلّمة فقط **(إلزامي: لا إحصاءات حقيقية)**.

---

## 6. المهام المنجزة

**V1 (commit b57a83f):**
- [x] بيئة Termux + Node LTS + فحص كامل.
- [x] هيكل + إعدادات TS/Vite/Tailwind/ESLint/Vitest.
- [x] نظام تصميم + Dark + RTL/LTR + i18n + Formatters.
- [x] مكوّنات أساسية + تخطيط متجاوب + 4 صفحات + SEO + Error Boundary.
- [x] 12 اختباراً + build + توثيق + Git.

**V5 — Phase 0 (commit e604a66):**
- [x] تدقيق الكود الحالي وأدلة صحته (typecheck/lint/test/build).
- [x] تحليل الفجوة مقابل متطلبات V5 لكل وحدة.
- [x] تصميم نماذج البيانات والرتب والتخزين وMarkdown والحركة.
- [x] خريطة المسارات والبنية المستهدفة والمخاطر وبوابة قبول المرحلة 1.
- [x] تحديث PROJECT_CONTEXT و DEVELOPMENT_PLAN.
- [x] **لا تغيير في كود التطبيق** — فقط `docs/phase-0-audit.md` + هذا الملف + الخطة.

**V5 — Phase 1 (فرع feat/skillforge-os-v5):**
- [x] فرع مستقل فوق Phase 0.
- [x] توكنز V5 كاملة + تحقق من صدورها في CSS الإنتاج.
- [x] ثيم داكن افتراضي + سكربت ما قبل الرسم + مفتاح تخزين جديد.
- [x] قاموس شل i18n مستقل (EN/AR) مدموج بنوع واحد مُتحقَّق.
- [x] AppShell + Sidebar متحرك/قابل للطي + Topbar + Brand + Drawer جوال.
- [x] 10 مسارات (6 أساسية + 4 حساب) + redirect + 404.
- [x] 9 مكوّنات UI قابلة لإعادة الاستخدام.
- [x] 7 اختبارات شل (ثيم داكن/محفوظ، توجيه، طي محفوظ، Escape، RTL).
- [x] typecheck + lint + 19/19 tests + build + dev smoke — كلها خضراء.

**V5 — Phase 2 (Overview Bento + Rank/XP):**
- [x] توكنز 12 فئة + 6 هويات + 4 رتب، مع تحقق من CSS الإنتاج.
- [x] نماذج النطاق + بيانات تجريبية (8 مهارات، 6 ملفات) ثنائية اللغة ومعلّمة Demo.
- [x] منطق الرتب/XP + شريط تقدم + اختبارات حدود كاملة.
- [x] مخزن `schemaVersion: 1` (مكتبة/تعديلات/حذف/استعادة) مع قراءة دفاعية.
- [x] Overview Bento: Rank + Leaderboard + Library + 8 SkillCards متجاوبة.
- [x] Modal تفاصيل بلوحة مفاتيح + مكتبة + تعديل/حذف بتأكيد وUndo.
- [x] قاموس Overview EN/AR + RTL + تنسيق Intl + حركة تحترم reduced motion.
- [x] 21 اختباراً جديداً (40/40 إجمالاً) + typecheck/lint/build + dev smoke خضراء.

**V5 — Phase 3 (Marketplace + My Skills):**
- [x] كتالوج 24 مهارة × 12 فئة (مهارتان لكل فئة) مع محتوى SKILL.md وبيانات ثنائية اللغة.
- [x] بحث debounced + فلاتر فئة/تقييم + فرز + تبويبات All/Featured/Trending/Vault.
- [x] حالات Empty/Loading حقيقية وعدّاد نتائج `aria-live`.
- [x] خزنة مفضلة مستقلة (`library/favorite`) مع حفظ بعد إعادة التحميل.
- [x] My Skills: Owned/Saved/Vault بعدّادات وEmpty states ورابط سوق فعلي.
- [x] معاينة SKILL.md آمنة + تنزيل Markdown حقيقي من نافذة التفاصيل.
- [x] إعادة استخدام SkillCard/SkillDetailModal دون أزرار وهمية.
- [x] قاموسا marketplace/library EN/AR + 19 اختباراً جديداً (59/59).
- [x] typecheck + lint + build + dev smoke — كلها خضراء.

**V5 — Phase 4 (Skill Builder IDE):**
- [x] محلل Markdown آمن بلا اعتماديات + `MarkdownView` (بلا `dangerouslySetInnerHTML`).
- [x] مخزن منشئ مُصدَّر (`schemaVersion: 1`) بدوال نقية لمجلدات/ملفات المهارة + استعادة تلقائية.
- [x] Explorer ببحث وإنشاء/نسخ/حذف للمهارات والملفات وحماية `SKILL.md`.
- [x] محرر بأرقام أسطر وشريط حالة وبحث داخلي و`Ctrl/Cmd+S` ونموذج تفاصيل ثنائي اللغة.
- [x] معاينة حية آمنة + ملخص مهارة (فئة/مستوى/إصدار/وسوم/تاريخ).
- [x] حفظ/نشر محلي (`skill/localPublish`) وإزالة نشر (`skill/localRemove`) مع تنظيف المكتبة.
- [x] تصدير مساحة العمل JSON + تصدير ملف Markdown + استيراد JSON بتحقق صارم.
- [x] استبدال `<pre>` الخام في تفاصيل المهارة بـ `MarkdownView` الآمن.
- [x] قاموس builder EN/AR + RTL + 16 اختباراً جديداً (75/75) تشمل XSS واستيراداً غير صالح.
- [x] typecheck + lint + 75/75 tests + build + dev smoke — كلها خضراء.

**V5 — Phase 5 (Community, Profiles & Reviews):**
- [x] نموذج `Review` + 8 مراجعات تجريبية ثنائية اللغة تُدمج مع المراجعات المحلية.
- [x] نموذج مراجعة بنجوم 1–5 ونص إلزامي (4–600 حرف) يرفض الإدخال الفارغ ويعرض رسالتي خطأ.
- [x] مراجعة واحدة لكل مؤلف/مهارة؛ إعادة الإرسال تحدّث نفس المراجعة.
- [x] حفظ/استعادة المراجعات وتصويتات Helpful في `skillforge:v5:data` بلا رفع schema، مع قراءة دفاعية.
- [x] متوسط تقييم المساحة + fallback معلّم لتقييم الكتالوج التجريبي.
- [x] CommunityPage: Creators / Leaderboard (XP) / Reviews / Achievements.
- [x] ProfilePage للملف المحلي `/profile` ولملفات المنشئين `/community/:profileId` + 404 صادق.
- [x] إنجازات محلية مبنية على النشر/الحفظ/الخزنة/المراجعات، وشارات منشئين تجريبية معلّمة.
- [x] قاموس community EN/AR (94 مفتاحاً) + RTL + 13 اختباراً جديداً (88/88).
- [x] typecheck + lint + 88/88 tests + build + dev smoke (7 مسارات) — كلها خضراء.

**V5 — Phase 6 (Analytics & Settings):**
- [x] AnalyticsPage: 6 مؤشرات محلية + نشاط حديث بمصادر حقيقية وحالات فارغة صادقة.
- [x] رسوم بلا مكتبات: 12 أسبوعاً للمراجعات المحلية، توزيع فئات المكتبة، وهيستوغرام 1–5.
- [x] SettingsPage: المظهر (داكن/فاتح/النظام)، اللغة (EN/AR + RTL)، والحركة (نظام/تقليل).
- [x] `MotionProvider` + `useMotion` + `data-reduce-motion` مع احترام `useCountUp` وCSS.
- [x] تصدير JSON كامل + استيراد بتحقق صارم (فارغ/JSON/إصدار/شكل) + رفض دون تغيير الحالة.
- [x] تصفير بتأكيد Modal يعيد الافتراضيات ويمسح مسودات المنشئ ويُبقي تفضيلات المظهر/اللغة.
- [x] `data/replace` / `data/reset` + `exportAppData` / `validateAppDataImport` مع فحص المهارات المحلية.
- [x] قاموسا analytics/settings EN/AR + 11 اختباراً جديداً (99/99).
- [x] typecheck + lint + 99/99 tests + build + dev smoke (11 مساراً) — كلها خضراء.

**V5 — Phase 7 (Animation & Responsiveness):**
- [x] Stagger مضبوط للدخول (50–200ms حسب الصفحة) + header blur drop عند التمرير.
- [x] Sidebar drawer ينزلق من الحافة المنطقية مع keyframes LTR/RTL منفصلة.
- [x] Ripple على الأزرار + مؤشر قائمة زجاجي + theme transition + count-up قائم.
- [x] Pointer glow بـ rAF وتحديث CSS variables بلا re-renders، معطّل على `pointer: coarse`.
- [x] تقليل blur/ظلال الجوال + إزالة blur من overlays الصغيرة + حماية `overflow-x: clip`.
- [x] RTL/LTR على الحركات والأيقونات/الـ dropdown، واحترام reduced-motion في كل حركة جديدة.
- [x] قياس الأداء: CSS 74.95KB (12.85 gzip) · app 310.07KB (82.64 gzip) · vendor 314.91KB (100.23 gzip).
- [x] إعادة تصنيف Notifications/Help كصفحتين نائبتين مع نص صادق لا يوعد بمرحلة.
- [x] typecheck + lint + 101/101 tests + build + dev smoke (11 مساراً) — كلها خضراء.

**V5 — Phase 8 (Final QA & Report):**
- [x] `git diff --check` + typecheck + lint + **141/141 tests** (وقتها) + build — كلها خضراء.
- [x] معاينة إنتاجية: 13 مساراً → 200، بما فيها مسار 404 داخل التطبيق.

**V5 — تقوية Phase 2 (MP-200–MP-205):**
- [x] MP-200: خط أساس مُتحقق (`f668623`) قبل التعديل.
- [x] MP-201: حالات تحميل/حفظ صريحة + مفاتيح استرداد + شريط عام + إعادة محاولة + كتابة قبل إعلان النجاح.
- [x] MP-203: حدود 5MB/50/200k/100 وتحقق صارم من الحقول والتكرارات والمراجع.
- [x] MP-202: أحدث ثلاث لقطات قابلة للاستعادة في الإعدادات والمنشئ مع نسخة أمان وتراجع.
- [x] MP-204: `npm run verify` + README + ARCHITECTURE + التقرير + تدقيق QA.
- [x] 31 اختبار تقوية جديداً: **200/200 في 29 ملفاً** + typecheck + lint + contrast + build.
- [ ] MP-205: QA على جهاز حقيقي (TalkBack · 360px · لمس · حافظة · معاينة إنتاج) — غير متاح هنا.
- [x] فحص كل مسار: `h1` واحد + اسم وصولي لكل زر/رابط (13/13 عربي وإنجليزي).
- [x] تدقيق الأزرار: لا معالجات فارغة ولا `href="#"` ولا `alert/confirm`؛ الحذف والتصفير بتأكيد.
- [x] الاختبارات الجديدة تغطي إعادة التركيب الكامل + حبس تركيز Modal + RTL/LTR + صدق النوائب.
- [x] إصلاح 4 مشكلات a11y: عناوين Markdown المكررة، تركيز خلفية Modal، أسهم Tabs في RTL، وتباين
  الوضع الفاتح (فئات/نجاح/تحذير/هوية).
- [x] توثيق صادق: `docs/final-report.md` + تحديث هذا الملف وخطة التطوير.

---

## 7. خريطة المراحل (V5)

| المرحلة | المحتوى | الحالة |
| --- | --- | --- |
| 0 | تدقيق + قرارات + توثيق | ✅ مكتملة |
| 1 | App Shell + Sidebar + Header + توكنز V5 + i18n | ✅ مكتملة |
| 2 | Overview Bento (8 بطاقات) + Modal + XP/Rank | ✅ مكتملة |
| 3 | Marketplace (بحث/فلاتر/فرز/تفاصيل/مفضلة) | ✅ مكتملة |
| 4 | Skill Builder IDE (Explorer/Editor/Preview/Import/Export) | ✅ مكتملة |
| 5 | Community + Profiles + Reviews + Leaderboard + Achievements | ✅ مكتملة |
| 6 | Analytics + Settings + Data management | ✅ مكتملة |
| 7 | صقل الحركة + الجوال + RTL + الأداء | ✅ مكتملة |
| 8 | QA نهائي + تقرير | ✅ مكتملة |

التفاصيل ومعايير القبول لكل مرحلة في [`DEVELOPMENT_PLAN.md`](./DEVELOPMENT_PLAN.md).

---

## 8. المشكلات المعروفة

1. **Termux (Google Play) مهجور** — يعمل الآن؛ الانتقال إلى F-Droid قرار مستخدم.
2. **تحذير npm `allow-scripts` لـ esbuild** — غير مؤثر (تم التحقق يدوياً). عند الخطأ: `npm approve-scripts esbuild`.
3. **تحذير إهمال eslint@9** — ترقية ESLint 10 مؤجلة.
4. **SPA routing** — يحتاج host rewrites إلى `index.html` عند النشر؛ معاينة Vite تعيد HTTP 200 لمسار غير موجود وتعرض صفحة 404 داخل التطبيق.
5. **لا تحقق بصري بالمتصفح** — التحقق عبر jsdom + HTTP + تحليل الحِزم؛ المعاينة المرئية مسؤولية المستخدم.
6. **Tailwind يفحص ملفات Markdown** — يضيف ~1.5KB CSS من أمثلة التوثيق (مقبول؛ `@source` غير موثوق في 4.3.5).
7. **بيانات V5 ستكون تجريبية بالكامل** حتى يُوصَل backend حقيقي؛ تُعلَّم بوضوح.
8. **صفحات Nova القديمة ما زالت في الكود** (`HomePage`/`PricingPage`/`DashboardPage`/`RootLayout`) لكنها خارج التوجيه؛ تبقى اختباراتها خضراء حتى إزالتها في مرحلة لاحقة.
9. **الاختبارات لا تستخدم Data Router** — قيد jsdom/Node 24 موثّق أعلاه؛ أي اختبار جديد يستخدم `renderApp` من `tests/test-utils.tsx`. تُشغَّل التفاعلات بـ `userEvent.setup({ delay: null })` و`testTimeout: 60000` و`maxWorkers: 2` لأن بيئة الهاتف بطيئة.
10. **إحصاء الخطة في `PlaceholderPage` = 8/8**؛ Notifications/Help خارج المراحل الثماني ولا تحمل رقم مرحلة (شارة `Planned`).
11. **مؤلف المهارة**: يُبحث عنه عبر `findProfile(authorId)`؛ مهارات المنشئ المنشورة محلياً تستخدم ملف المستخدم الحالي (`hakim`) لذا لا تظهر كـ «مؤلف مجهول».
12. **حذف المهارات تجريبي محلي** — override في `localStorage` وليس حذفاً من مصدر البيانات؛ مناسب الآن، ويُستبدل عند وجود backend.
13. **الكتالوج ثابت في `data/skills.ts`** (24 عنصراً) وتُدمج معه مهارات `localSkills` المنشورة من المنشئ؛ تظهر المحلية فقط بعد الضغط على Save.
14. **التنزيل يعتمد على Blob URLs** — يعمل في المتصفحات الحديثة، ورسالة فشل صادقة إن غاب الدعم (لا تنزيل وهمي).
15. **مساحة عمل المنشئ محلية بالكامل** — الاستيراد JSON فقط (لا ZIP/مجلدات نظام)، ومجلدات المهارات مستوى واحد (ملفات داخل مجلد المهارة فقط). لا مزامنة بين أجهزة.
16. **المراجعات والتصويتات محلية فقط** — لا تُنشر لأحد ولا تظهر لملفات أخرى؛ المشاركة العامة تحتاج backend/moderations. تُعلَّم الحالة بوضوح في الواجهة.
17. **ملفات المنشئين ولوحة الصدارة والشارات بيانات تجريبية** — الأسماء/XP/السمعة/الشارات مثبتة في `data/demo.ts` و`lib/achievements.ts`. ملف `/profile` وحده حي من المخزن.
18. **متوسط التقييم** يُحسب من مراجعات المساحة فقط؛ عند غيابها يُعرض تقييم الكتالوج التجريبي مع ملاحظة صريحة، ولا يُدمج الاثنان في رقم واحد.
19. **الإشعارات والمساعدة صفحتان نائبتان خارج المراحل الثماني** (Roadmap · Planned) وليستا ميزتين مكتملتين؛ لا أزرار وهمية فيهما.
20. **تصدير المساحة يغطي بيانات التطبيق فقط** (المكتبة/XP/المهارات المحلية/المراجعات/التصويتات). مسودات المنشئ تُصدَّر من Builder، ولا يوجد ملف موحّد للاثنين بعد.
21. **رسم الـ12 أسبوعاً يعرض المراجعات المحلية فقط** — لا يوجد سجل أحداث تاريخي للحفظ/المفضلة، لذا لا نختلق تاريخاً. الرسوم الأخرى تعكس الحالة الحالية.
22. **تفضيل الحركة يقلّل فقط** — «اتّباع النظام» قد يبقي التقليل مفعّلاً إن كان الجهاز يطلبه؛ لا يمكن فرض حركة كاملة ضد إعداد النظام (قرار وصولي).
23. **مؤشر «المنشور» يشمل مهارات Hakim التجريبية** الأربع في الكتالوج + المهارات المحلية، ويُعلَّم المصدر التجريبي في ترويسة الصفحة.
24. **لا تحقق بصري آلي على 360px** — لا يوجد متصفح headless في Termux؛ الحماية `overflow-x: clip` + مراجعة الأدلة البنيوية، والمعاينة المرئية على المستخدم.
25. **Ripple يتمركز في الزر** وليس من نقطة المؤشر، لأنه CSS-only بلا listener لكل ضغطة (قرار أداء).
26. **Pointer glow للشاشات الدقيقة فقط** — لا يُركّب listener على `pointer: coarse` ولا مع تقليل الحركة، ولا يظهر في الاختبارات (بيئة reduced-motion).
27. **Theme transition قد يُتخطى** مع reduced motion أو عند أول تحميل؛ التغيير فوري حينها بدل التلاشي.
28. **حركات hover/active تُصفَّر** عبر فئات `motion-*` عند تقليل الحركة، لكن `active:scale` على بعض العناصر يبقى فورياً بلا انتقال.
29. **عناوين Markdown داخل المعاينات مُزاحة** (`headingOffset`): +1 في Builder و+2 في Modal، حتى يبقى `h1` واحد للصفحة؛ هذا يغيّر مستوى العنوان الدلالي لا شكله البصري.
30. **الوضع الفاتح عُدّلت توكنز فئاته وهويته** لتحقيق تباين AA على النص الصغير؛ الوضع الداكن (الافتراضي) لم يتغيّر. التباين حُسب رياضياً من OKLCH، لا بأداة DevTools.
31. **لا فحص axe ولا قارئ شاشة آلي** — مراجعة الوصول يدوية/بنيوية + اختبارات jsdom؛ الفحص بقارئ شاشة حقيقي يبقى على المستخدم.

---

## 9. طريقة الاستكمال

```bash
cd ~/Projects/ProfessionalApp
npm run dev        # http://localhost:5173
npm run typecheck && npm run lint && npm test && npm run build
```

قيادة العمل: `CONTINUE` | `PAUSE` | `STATUS` | `AUDIT` | `FIX` | `RESUME`.
