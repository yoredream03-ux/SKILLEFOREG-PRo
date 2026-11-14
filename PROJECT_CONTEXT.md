# PROJECT_CONTEXT.md

> **المرجع المركزي للمشروع.** اقرأه أولاً في كل جلسة OpenCode جديدة قبل أي تعديل.
> **آخر تحديث:** 2026-11-14 — المرحلة 1 (الهيكل والتوكنز) مكتملة على فرع `feat/skillforge-os-v5`.

---

## 0. هوية المنتج

**SkillForge OS V5 — AI Skills Marketplace & Creation Workspace**

منصة تشغيل متكاملة لاكتشاف مهارات الذكاء الاصطناعي ونشرها وتنظيمها وتقييمها وإدارتها، بواجهة
مستوحاة من أنظمة التشغيل: Sidebar تفاعلي، Bento Grid، IDE Workspace داخل المتصفح، نظام رتب وسمعة،
وتحليلات — بالعربية والإنجليزية مع RTL كامل.

- **البداية:** المشروع كان `Nova` (starter ثنائي اللغة) في commit `b57a83f`.
- **القرار:** V5 يُبنى فوق أسس Nova (Stack، i18n، Theme، التوكنز، المكوّنات، الاختبارات).
- **الآن:** المرحلة 1 مكتملة — App Shell داكن + Sidebar متحرك + i18n عربي/إنجليزي RTL كامل + 9 مكوّنات UI جديدة.
- **المرجع التفصيلي:** [`docs/phase-0-audit.md`](./docs/phase-0-audit.md).

كل مسارات الشل العشرة تعمل الآن كصفحات نائبة **معلّمة بمرحلتها**؛ الصفحات التسويقية القديمة
(`HomePage`, `PricingPage`, `DashboardPage`) ما زالت موجودة في الكود لكنها **خارج التوجيه**، وتُزال/تُعاد
استخدامها في المرحلة 2.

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

## 3. الحالة الحالية (V5 — Phase 1)

| البند | القيمة |
| --- | --- |
| الفرع | `feat/skillforge-os-v5` |
| الأساس | `e604a66` (Phase 0 docs) فوق `b57a83f` (Nova) |
| شجرة العمل | Phase 1 كاملة (بانتظار commit المرحلة) |
| اعتماديات | 4 runtime / 18 dev — **بلا إضافات** |
| typecheck | ✅ 0 أخطاء |
| lint | ✅ 0 تحذيرات |
| tests | ✅ 19/19 (12 قديمة + 7 شل) |
| build | ✅ CSS 46.0KB (8.95KB gzip) · app JS 56.3KB (18.7KB gzip) · vendor 315KB (100KB gzip) |
| dev smoke | ✅ `/`, `/marketplace`, `/src/main.tsx` ترجع 200 و`class="dark"` موجود |

### ما أُنجز في Phase 1

- توكنز V5: `--secondary`, `--warning`, `--surface-raised`, `--text`, 8 ألوان فئات, 4 ألوان رتب,
  `glass`/`ambient`/`grid` utilities, وتخفيف blur على الجوال. **تم التحقق من صدور المتغيرات في CSS النهائي.**
- داكن افتراضي: `index.html` + سكربت ما قبل الرسم + `ThemeProvider` على `skillforge:v5:theme`، والفاتح خيار.
- i18n: قاموس شل مستقل (`shell/{en,ar}.ts`) مدموج في نوع واحد + `STORAGE_PREFIX` للترجمة.
- App Shell: `AppShell`, `Sidebar` (مؤشر نشط متحرك بقياس فعلي، طي محفوظ، درج جوال بـ Escape وقفل تمرير),
  `Topbar`, `Brand`, `navigation.ts`, `routes.tsx` (10 مسارات + redirect `/dashboard` + 404).
- مكوّنات UI: Modal, Input, Select, Tabs, Progress, Tooltip, Dropdown, EmptyState, StarRating —
  كلها مع أسماء وصول وقفل تركيز/تنقل لوحة مفاتيح.
- كل صفحة نائبة تعرض Phase badge + Demo/Local + Progress صادق، **بلا أزرار وهمية**.

### ما يمكن البناء عليه فوراً

- نفس أساس Nova السابق (رموز، `Intl`, Providers، `ErrorBoundary`, `useSEO`, `useLocalStorage`, `useMediaQuery`).
- `Button`, `Card`, `Badge`, `Skeleton`, `Container`, `PageHeader`, `SectionHeading` + المكوّنات التسعة الجديدة.
- `routes.tsx` كمصدر واحد للمسارات (يستخدمه التطبيق والاختبارات).
- `tests/test-utils.tsx` (`renderApp` عبر `useRoutes`) + `setup.ts` (matchMedia stub).

---

## 4. هيكل الملفات الحالي

```
config/  tsconfig + eslint
docs/    design-system.md · phase-0-audit.md
public/  favicon · manifest · robots · og-cover
src/
  app/      AppShell · Sidebar · Topbar · Brand · navigation.ts · routes.tsx
  components/{ui,layout,sections,dashboard,feedback}
  hooks/   useI18n · useTheme · useLocalStorage · useMediaQuery · useSEO · useDashboard
  layouts/ RootLayout (legacy, unrouted)
  lib/{i18n,theme} · content.ts · env.ts · utils.ts
  lib/i18n/shell/{en,ar}.ts
  pages/   PlaceholderPage · NotFoundPage · HomePage/PricingPage/DashboardPage (legacy, unrouted)
  services/http.ts · dashboard.ts
  styles/index.css
tests/     shell.test.tsx + legacy suites (19 اختباراً)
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

---

## 7. خريطة المراحل (V5)

| المرحلة | المحتوى | الحالة |
| --- | --- | --- |
| 0 | تدقيق + قرارات + توثيق | ✅ مكتملة |
| 1 | App Shell + Sidebar + Header + توكنز V5 + i18n | ✅ مكتملة |
| 2 | Overview Bento (8 بطاقات) + Modal + XP/Rank | ⏳ التالية |
| 3 | Marketplace (بحث/فلاتر/فرز/تفاصيل/مفضلة) | ⏳ |
| 4 | Skill Builder IDE (Explorer/Editor/Preview/Import/Export) | ⏳ |
| 5 | Community + Profiles + Reviews + Leaderboard | ⏳ |
| 6 | Analytics + Settings + Data management | ⏳ |
| 7 | صقل الحركة + الجوال + RTL + الأداء | ⏳ |
| 8 | QA نهائي + تقرير | ⏳ |

التفاصيل ومعايير القبول لكل مرحلة في [`DEVELOPMENT_PLAN.md`](./DEVELOPMENT_PLAN.md).

---

## 8. المشكلات المعروفة

1. **Termux (Google Play) مهجور** — يعمل الآن؛ الانتقال إلى F-Droid قرار مستخدم.
2. **تحذير npm `allow-scripts` لـ esbuild** — غير مؤثر (تم التحقق يدوياً). عند الخطأ: `npm approve-scripts esbuild`.
3. **تحذير إهمال eslint@9** — ترقية ESLint 10 مؤجلة.
4. **SPA routing** — يحتاج host rewrites إلى `index.html` عند النشر.
5. **لا تحقق بصري بالمتصفح** — التحقق عبر jsdom + HTTP + تحليل الحِزم؛ المعاينة المرئية مسؤولية المستخدم.
6. **Tailwind يفحص ملفات Markdown** — يضيف ~1.5KB CSS من أمثلة التوثيق (مقبول؛ `@source` غير موثوق في 4.3.5).
7. **بيانات V5 ستكون تجريبية بالكامل** حتى يُوصَل backend حقيقي؛ تُعلَّم بوضوح.
8. **صفحات Nova القديمة ما زالت في الكود** (`HomePage`/`PricingPage`/`DashboardPage`/`RootLayout`) لكنها خارج التوجيه؛ تبقى اختباراتها خضراء حتى إزالتها في Phase 2.
9. **الاختبارات لا تستخدم Data Router** — قيد jsdom/Node 24 موثّق أعلاه؛ أي اختبار جديد يستخدم `renderApp` من `tests/test-utils.tsx`.
10. **إحصاء Phase في الشل ثابت عند 1** في `PlaceholderPage`؛ يُحدَّث مع كل مرحلة مكتملة.

---

## 9. طريقة الاستكمال

```bash
cd ~/Projects/ProfessionalApp
npm run dev        # http://localhost:5173
npm run typecheck && npm run lint && npm test && npm run build
```

قيادة العمل: `CONTINUE` | `PAUSE` | `STATUS` | `AUDIT` | `FIX` | `RESUME`.
