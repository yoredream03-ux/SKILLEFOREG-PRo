# DEVELOPMENT_PLAN.md — SkillForge OS V5

خطة تنفيذ مراحلية، كل مرحلة تُسلَّم وتُتحقَّق ثم تتوقف بانتظار موافقة.
**آخر تحديث:** 2026-11-30 — Phase 8 وتدقيق QA مكتملان، وأُضيفت تقوية الموثوقية MP-200–MP-205.

بوابة عامة لكل مرحلة (لا تُعتبر منجزة بدونها):

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

---

## Phase 0 — Audit & Decisions ✅

- [x] فحص المشروع الحالي بالأدلة (46 ملف مصدر، 4 اعتماديات runtime).
- [x] تأكيد الصحة: typecheck ✅ · lint ✅ · 12/12 tests ✅ · build ✅.
- [x] جرد ما يعمل وما ينقص مقابل متطلبات V5.
- [x] تصميم نماذج البيانات (Skill/User/Review/WorkspaceFile/Rank).
- [x] قرارات: Markdown مخصص آمن، تخزين مُصدَّر، حركة CSS فقط، رتب 4.
- [x] خريطة مسارات + بنية مستهدفة + مخاطر + معايير قبول المرحلة 1.
- [x] تحديث `PROJECT_CONTEXT.md` + `docs/phase-0-audit.md` + هذه الخطة.
- [x] **صفر تعديل على كود التطبيق.**

**المخرجات:** `docs/phase-0-audit.md`، `PROJECT_CONTEXT.md`، `DEVELOPMENT_PLAN.md`.
**قرارات معلّقة:** انظر §10 من التدقيق (فرع العمل، إزالة صفحات Nova، Markdown، الوضع الفاتح).

---

## Phase 1 — App Shell & Design Tokens ✅

- [x] فرع `feat/skillforge-os-v5` (بعد الموافقة).
- [x] توكنز V5: `--secondary`, `--text` alias, ألوان 12 فئة معتمدة, ألوان 4 رتب, هويات مستخدمين مستقلة.
- [x] ثيم داكن افتراضي + إبقاء الفاتح + مفتاح `skillforge:v5:theme` + سكربت ما قبل الرسم.
- [x] `AppShell`: Sidebar (طي/فتح محفوظ، مؤشر نشط متحرك، أيقونات) + Header + MobileNav (Escape + قفل تمرير).
- [x] ستة أقسام أساسية + Settings/Profile/Notifications/Help.
- [x] قاموس شل i18n مستقل (`shell/en.ts` + `shell/ar.ts`) مدموج بنوع واحد.
- [x] مكوّنات UI جديدة: Modal, Input, Select, Tabs, Progress, Tooltip, Dropdown, EmptyState, StarRating.
- [x] Placeholder صفحات معلّمة "Phase N" — **لا أزرار وهمية**.
- [x] اختبارات: ثيم + توجيه + RTL + فتح/طي Sidebar (7 اختبارات، الإجمالي 19/19).

**القبول:** ✅ التنقل يعمل على 360px وسطح المكتب، اللغة تُبدّل الاتجاه بلا كسر، وكل الفحوص خضراء
(typecheck/lint/tests/build + dev smoke).

**ملاحظات للمرحلة 2:** الصفحات القديمة ما زالت في الكود بلا توجيه؛ تُزال/تُعاد استخدامها هنا. استخدم
`renderApp` من `tests/test-utils.tsx` (لا Data Router في الاختبارات).

---

## Phase 2 — Overview Bento + Rank/XP ✅

- [x] Bento Grid متجاوب بـ 8 بطاقات مهارات (بيانات تجريبية واقعية).
- [x] بطاقة: عنوان، وصف، فئة، مؤلف، تقييم، استخدام، مستوى، توثيق، تقدم، OPEN (لا BUILD قبل Phase 4).
- [x] Hover lift + glow ديناميكي + click scale + Modal بتفاصيل + Add to library.
- [x] Edit/Delete للمهارات المملوكة محلياً فقط + تأكيد + Undo.
- [x] RankCard: Bronze/Silver/Gold/Diamond + XP count-up + شارات + Leaderboard مصغّر.
- [x] فصل الهوية اللونية عن الرتبة (Hakim Gold/violet، Shaitan Silver/crimson، Khalid Bronze/ivory — Demo).
- [x] استبدال Home التسويقية بـ Overview + redirect `/dashboard` → `/`.
- [x] تحديث الاختبارات (بطاقات، فتح/إغلاق Modal، XP، حذف/تعديل، عربي/RTL).

**القبول:** ✅ 8 بطاقات تعمل كلياً، Modal يفتح/يغلق بلوحة المفاتيح، والحسابات مُختبرة
(حدود الرتب + تقدم XP + مخزن defensively-parsed).

**المخرجات:** 12 فئة + 6 هويات + 4 رتب في CSS؛ `types/domain.ts`; `data/demo.ts`; `lib/rank.ts`;
`lib/taxonomy.ts`; `store/{appData,AppDataProvider,keys}`; `features/overview/*`; `Toast`/`Textarea`;
قاموس `overview/{en,ar}`; 21 اختباراً جديداً (الإجمالي **40/40**).
**الحزمة:** CSS 65.68KB (11.42 gzip) · app 125.71KB (36.97 gzip) · vendor 314.83KB (100.21 gzip).
**ملاحظات للمرحلة 3:** أعد استخدام `useAppData`/`resolveSkills` و`SkillDetailModal` و`taxonomy` بدل
تكرار المنطق؛ لا تُضف مكتبات بحث/رسوم. البيانات التجريبية الحالية 8 مهارات فقط، والمرحلة 3 تتطلب 24.

---

## Phase 3 — Marketplace + My Skills ✅

- [x] 24 مهارة × 12 فئة (مهارتان لكل فئة)، ثنائية اللغة، مع محتوى SKILL.md.
- [x] بحث debounced + فلاتر فئة/تقييم + فرز (شعبية/أحدث/أعلى تقييم) + Featured/Trending.
- [x] صفحة/Modal تفاصيل: كل الحقول المطلوبة + معاينة SKILL.md + تنزيل Markdown حقيقي.
- [x] مفضلة + My Vault + مؤشر محلي واضح (Demo/Local في كل صفحة).
- [x] Empty state + loading state حقيقي أثناء debounce.
- [x] صفحة My Skills بتبويبات Owned/Saved/Vault بعدّادات وEmpty states.
- [x] اختبارات: 9 فلاتر/فرز نقي + 6 سوق + 3 مكتبة + 1 مفضلة في المخزن.

**القبول:** ✅ كل تركيبة بحث/فلتر/فرز/تبويب مُختبرة، والمفضلة تبقى بعد إعادة التحميل
(اختبار unmount → render مع localStorage)، والحزمة تُبنى بلا اعتماديات جديدة.

**المخرجات:** `data/skills.ts` (24)؛ `features/marketplace/{MarketplacePage,filterSkills}`;
`features/library/MySkillsPage`؛ `hooks/useDebouncedValue`; `lib/download.ts`;
`SkillCard`/`SkillDetailModal` بنجمة خزنة ومعاينة/تنزيل اختياريين؛ قاموسا `marketplace` و`library`.
**الحزمة:** CSS 66.59KB (11.55 gzip) · app 173.38KB (50.42 gzip) · vendor 314.83KB (100.21 gzip).
**ملاحظات للمرحلة 4:** استخدم `localSkills` و`SkillPatch` الموجودين، وأعد استخدام نفس البطاقة/التفاصيل.
(تم في Phase 4: بُني مُعرض Markdown آمن بـ allowlist واستُبدلت معاينة `<pre>` الخام في نافذة التفاصيل.)

---

## Phase 4 — Skill Builder IDE ✅

- [x] ثلاثة ألواح: Explorer (مجلدات مهارات/ملفات/إنشاء/تعديل/حذف/بحث) + Editor + Preview.
- [x] محرر Markdown بأرقام أسطر + مؤشر غير محفوظ + بحث داخل المستند + حفظ (`Ctrl/Cmd+S`).
- [x] معاينة حية عبر مُعرض آمن (شجرة توكنات + allowlist، بلا HTML خام) + metadata.
- [x] New/Edit/Save/Duplicate/Delete/Export/Import/Preview.
- [x] تخزين `skillforge:v5:builder:workspace` + استعادة تلقائية عند كل تعديل.
- [x] اختبارات: عمليات الملفات + XSS payloads في Markdown + import غير صالح.

**القبول:** ✅ إنشاء مهارة → تعديل SKILL.md → معاينة → إعادة تحميل الصفحة → المحتوى محفوظ
(اختبار unmount → render مع localStorage)، والحفظ الصريح ينشر المهارة في My Skills.

**المخرجات:** `lib/markdown.ts`; `components/ui/MarkdownView.tsx`;
`features/builder/{BuilderPage,EditorPanel,PreviewPanel,builderStore,useBuilderWorkspace}`;
`skill/localPublish` + `skill/localRemove` في المخزن والموفّر؛ قاموس `builder/{en,ar}`;
`SkillDetailModal` بمُعرض آمن؛ `downloadTextFile(..., mime)`.

**الحزمة:** CSS 69.14KB (11.88 gzip) · app 223.95KB (62.61 gzip) · vendor 314.83KB (100.21 gzip).
**الاختبارات:** 75/75 (16 جديدة: 4 Markdown آمن + 8 مخزن المنشئ + 4 واجهة المنشئ).

**ملاحظات للمرحلة 5:** أعد استخدام `MarkdownView` لأي نص مراجعة، و`publishLocalSkill` لإحصاء
المهارات المنشورة. المنشئ محلي بالكامل والاستيراد JSON فقط، ولا تفاعل اجتماعي حقيقي بعد.

---

## Phase 5 — Community & Profiles ✅

- [x] ملفات عامة (Hakim/Shaitan/Khalid + 3 آخرين Demo) مع شارات Demo.
- [x] Leaderboard بالـXP + ترتيب المستخدم الحالي.
- [x] مراجعات 1–5 نجوم + نص إلزامي (تحقق) + تاريخ + Helpful.
- [x] شاشة إنجازات + تقدم.
- [x] فصل واضح بين ما هو محلي وما يحتاج backend (لا ادعاء مجتمع حقيقي).
- [x] اختبارات: منع مراجعة فارغة + حساب متوسط التقييم.

**القبول:** ✅ إضافة مراجعة محلية تظهر فوراً وتُحفظ بعد إعادة التحميل، والنموذج يرفض التقييم أو النص غير الصالح.

**المخرجات:** `features/community/{CommunityPage,ProfilePage,ReviewList,achievementIcons}`;
`lib/reviews.ts`; `lib/achievements.ts`; `data/reviews.ts`; إجراءا `review/add` و`review/helpful`
في المخزن والموفّر؛ قاموس `community/{en,ar}`؛ مسارات `/community`, `/community/:profileId`, `/profile`.

**القرارات:** مراجعة واحدة لكل مؤلف/مهارة (إعادة الإرسال = تحديث)؛ المراجعات داخل
`skillforge:v5:data` بلا رفع `schemaVersion` مع قراءة دفاعية؛ متوسط المساحة منفصل عن تقييم
الكتالوج التجريبي (fallback معلّم)؛ Helpful مجموعة معرّفات محلية تُضاف للعدد الأصلي.

**الحزمة:** CSS 70.44KB (12.07 gzip) · app 274.12KB (73.85 gzip) · vendor 314.91KB (100.23 gzip).
**الاختبارات:** 88/88 (13 جديدة: 8 منطق مراجعات/مخزن + 5 واجهة مجتمع/ملفات).
**dev smoke:** `/`, `/marketplace`, `/my-skills`, `/builder`, `/community`, `/community/layla`, `/profile` → 200.

**حدود معروفة:** ملفات المنشئين ولوحة الصدارة والشارات تجريبية؛ المراجعات والتصويتات محلية ولا
تُشارك؛ الإشعارات ما زالت صفحة نائبة خارج المراحل الثماني.

**ملاحظات للمرحلة 6:** أعد استخدام `lib/reviews.ts` (المتوسط/العدد) و`lib/achievements.ts`
(التقدم) في Analytics، و`data.reviews` كمصدر لنشاط المراجعات الحديث.

---

## Phase 6 — Analytics & Settings ✅

- [x] مؤشرات: منشورة/محفوظة/متوسط تقييم/XP/سمعة + نشاط حديث + مراجعات حديثة.
- [x] رسوم CSS/SVG: اتجاه 12 أسبوعاً + توزيع فئات + هيستوغرام تقييمات.
- [x] Settings: المظهر، اللغة، تقليل الحركة، إعادة تعيين البيانات (تأكيد).
- [x] تصدير JSON + استيراد بتحقق صارم + رسائل خطأ واضحة.
- [x] اختبارات: validate import (رفض/قبول) + reset.

**القبول:** ✅ تصدير → استيراد يعيد نفس الحالة (مُختبر في `tests/workspace-import.test.ts` وواجهة Settings)،
والملف التالف/إصدار خاطئ/مهارة ناقصة يُرفض دون تغيير `localStorage`.

**المخرجات:** `features/analytics/AnalyticsPage`; `features/settings/SettingsPage`;
`lib/analytics.ts`; `lib/motion/{context,MotionProvider}` + `hooks/useMotion`;
إجراءا `data/replace`/`data/reset` و`exportAppData`/`validateAppDataImport` في المخزن؛
قاموسا `analytics/{en,ar}` و`settings/{en,ar}`؛ `data-reduce-motion` في CSS.

**القرارات:** الرسوم تُحسب من بيانات حقيقية فقط (اتجاه المراجعات المحلية، فئات المكتبة المحفوظة،
هيستوغرام كل المراجعات مع تعليم التجريبي)؛ استيراد صارم يرفض ولا يجزّئ؛ التصفير يمسح بيانات المساحة
ومسودات المنشئ ويُبقي المظهر/اللغة؛ تفضيل الحركة يقلّل فقط ولا يفرض حركة ضد النظام.

**الحزمة:** CSS 72.11KB (12.24 gzip) · app 308.77KB (82.18 gzip) · vendor 314.91KB (100.23 gzip).
**الاختبارات:** 99/99 (11 جديدة: 3 حسابات تحليلات + 4 تحقق استيراد + 4 واجهة تحليلات/إعدادات).
**dev smoke:** 11 مساراً → 200 (بما فيها `/analytics`, `/settings`, `/notifications`, `/help`).

**حدود معروفة:** التصدير يغطي بيانات التطبيق فقط (مسودات المنشئ تُصدَّر من Builder)؛ رسم 12 أسبوعاً
يعرض المراجعات المحلية فقط لعدم وجود سجل أحداث تاريخي للحفظ/المفضلة.

**ملاحظات للمرحلة 7:** استخدم `useMotion`/`data-reduce-motion` لأي حركة جديدة، وحافظ على حدود
360px واختبر RTL قبل إضافة stagger/glow. راجع حجم app JS (310.07KB) عند إضافة أي مكتبة أو أيقونات.

---

## Phase 7 — Animation & Responsiveness ✅

- [x] Stagger للدخول (50–200ms حسب الصفحة)، header blur drop بعد التمرير، sidebar slide RTL/LTR.
- [x] Ripple على الأزرار + animated pill + theme transition + count-up قائم.
- [x] Mouse glow (rAF) مع تعطيله على `pointer: coarse` وتقليل الحركة.
- [x] تقليل blur/ظلال على الشاشات الصغيرة، وإزالة blur من overlays الجوال.
- [x] RTL/LTR على كل الحركات + `prefers-reduced-motion` وتصفير lift/tilt/pop.
- [x] قياس الأداء: لا re-render من تتبّع المؤشر، scroll listener واحد بـ rAF.

**القبول:** ✅ الحركة تُعطّل كلياً مع reduced motion (سمة `data-reduce-motion` + CSS + اختبار).
بالنسبة لـ360px: أُضيف `overflow-x: clip` على `html/body` مع تدقيق الفئات الضيقة؛ لا يوجد متصفح
headless في Termux، لذا يبقى التحقق البصري النهائي مسؤولية المستخدم.

**المخرجات:** `components/motion/PointerGlow`; `Topbar` بـ`data-scrolled`; drawer keyframes وRTL;
فئات `.btn-ripple`/`.motion-lift(-lg)`/`.motion-pop`/`.motion-tilt`/`.topbar`/`.pointer-glow`;
`theme-transition` في `ThemeProvider`; تحديث stagger في صفحات V5; اختباران جديدان (101/101).

**الحزمة:** CSS 74.95KB (12.85 gzip) · app 310.07KB (82.64 gzip) · vendor 314.91KB (100.23 gzip).
**dev smoke:** 11 مساراً → 200.

**تصحيح تسمية:** Notifications/Help نُقلتا لاحقاً إلى خارج المراحل الثماني، ونصهما يوضّح أنهما خطة لا وعد.

**حدود معروفة:** Ripple يتمركز في الزر (CSS-only)؛ pointer glow للشاشات الدقيقة فقط؛ theme transition
يُتخطى مع reduced motion؛ لا تحقق بصري آلي لعرض 360px.

**ملاحظات للمرحلة 8:** أي حركة جديدة يجب أن تستخدم فئات `motion-*` أو تحترم `data-reduce-motion`.
راجع الحِزم بعد أي إضافة، وتأكد أن Notifications/Help لا تُوصف كميزتين مكتملتين.

---

## Phase 8 — Final QA & Report ✅

- [x] `git diff --check` + typecheck + lint + **141/141 tests** (وقتها) + build + معاينة إنتاجية (13 مساراً → 200).
- [x] المرور على كل مسار وكل زر تفاعلي: `tests/qa.test.tsx` يفحص `h1` واحداً واسماً وصولياً لكل
  زر/رابط في 13 مساراً؛ لا معالجات فارغة ولا `href="#"` ولا `alert/confirm`.
- [x] التحقق من الاستمرارية بعد إعادة التركيب الكامل: المظهر/اللغة/المكتبة + الخزنة + مسودة Builder.
- [x] مراجعة a11y: لوحة مفاتيح، تسميات، وتباين. أُصلحت عناوين Markdown المكررة، تركيز خلفية Modal،
  أسهم Tabs في RTL، وتباين الوضع الفاتح (فئات/نجاح/تحذير/هوية).
- [x] `docs/final-report.md` + تحديث `PROJECT_CONTEXT.md` (ما يعمل / Demo / يحتاج backend / ما لم يُختبر).
- [x] تصحيح تسمية النوائب: Notifications/Help خارج المراحل الثماني (`Roadmap · Planned` + شارة Planned)،
  والخطة 8/8.

**القبول:** ✅ كل الفحوص خضراء، لا زر غير وظيفي، والتوثيق مطابق للواقع.

**المخرجات:** `tests/qa.test.tsx` (29 اختباراً بعد إضافة مسح عربي كامل)؛ `headingOffset` في `MarkdownView`؛ إصلاح تركيز Modal؛
أسهم Tabs واعية بـ RTL؛ تعديل توكنز التباين؛ `docs/final-report.md`.

**الحزمة:** CSS 75.48KB (12.99 gzip) · app 312.11KB (83.41 gzip) · vendor 314.91KB (100.23 gzip).

**حدود معروفة:** لا متصفح headless (لا تحقق بصري 360px) ولا axe/قارئ شاشة آلي؛ التباين محسوب من
OKLCH؛ SPA 404 يعيد HTTP 200 في المعاينة.

---

## تقوية Phase 2 — الموثوقية (MP-200–MP-205) ✅ (عدا جهاز حقيقي)

- [x] **MP-201:** `saveAppData` / `saveBuilderWorkspace` تُعيد `boolean`؛ حالات `ok/empty/corrupt/version`؛
  حفظ الحمولة التالفة في مفاتيح استرداد؛ شريط تخزين عام بإعادة المحاولة والتصدير؛ الاستبدال/التصفير
  لا يعلنان النجاح قبل نجاح الكتابة.
- [x] **MP-203:** حد 5MB للملف · 50 مهارة محلية · 200k للمحتوى · 100 مراجعة، وتحقق صارم من الحقول
  والتكرارات والمراجع والتعديلات، وعرض اسم الملف وحجمه قبل التأكيد.
- [x] **MP-202:** أحدث ثلاث لقطات قابلة للاستعادة/الحذف في الإعدادات والمنشئ، مع تحقق ونسخة أمان
  قبل الاستبدال وتراجع فوري.
- [x] **MP-204:** `npm run verify` (typecheck + lint + test + contrast + build) وتحديث الوثائق.
- [x] **الاختبارات:** 200/200 في 29 ملفاً (+31 اختبار تقوية) — typecheck/lint/contrast/build خضراء.
- [ ] **MP-205:** ما نُفّذ آلياً: فحص معاينة الإنتاج أعاد 200 لـ15 مساراً و3 أصول. تبقى بنود الجهاز
  الحقيقي (TalkBack · 360px البصري · انعكاس RTL · لمس · حافظة · تباين على الشاشة · تقليل حركة النظام)
  `NOT TESTED` في `docs/device-qa-checklist.md`.

**الحزمة بعد التقوية:** CSS 76.01KB (13.07 gzip) · app 360.29KB (94.02 gzip) · vendor 314.91KB (100.23 gzip).

### Phase 3 المقترحة — إغلاق الجهاز ثم الأرشفة الموحّدة

1. **P0 — إغلاق MP-205:** جولة Android حقيقية على القائمة الحالية، وإصلاح أي انحراف 360px/RTL/لمس/
   TalkBack، ثم تحويل البنود من `NOT TESTED` إلى `PASS` بأدلة.
2. **P1 — أرشفة موحّدة:** ملف واحد يشمل `AppData` و`BuilderWorkspace` مع مخطط إصدار واضح، واستيراد
   ذرّي يتحقق من الجزأين قبل أي كتابة، وإبقاء النسخ المنفصلة للتوافق.
3. **P2 — مزامنة اختيارية:** تبقى خلف واجهة `services/` ومنفصلة تماماً عن النمط المحلي؛ لا تُضاف
   اعتماديات runtime قبل موافقة صريحة.
4. **P2 — تحسينات مؤجلة:** ZIP/مجلدات، مراجعات عامة، إشعارات حقيقية — كلها تتطلب خادماً وليست جزءاً
   من هذه المرحلة المحلية.

---

## سجل V1 (مرجع تاريخي)

Nova starter اكتمل في `b57a83f`: بيئة Termux، تصميم داكن/فاتح، i18n AR/EN، 4 صفحات، 12 اختباراً،
build ناجح، وتوثيق كامل. الأسس تُعاد استخدامها في V5؛ الصفحات التسويقية تُستبدل في Phase 2.

---

## قواعد العمل

1. لا حذف ميزة تعمل دون سبب موثّق (Git مرجع دائم).
2. كل نص واجهة يُضاف للقاموسين معاً.
3. كل ميزة جديدة = نوع + بيانات + حالة + اختبار + حالة فراغ/تحميل.
4. لا ادعاء وظيفة خلفية غير موجودة؛ استخدم شارة Demo/Local.
5. تحديث PROJECT_CONTEXT بعد كل مرحلة.
6. توقف بعد كل مرحلة وانتظر `CONTINUE`.
