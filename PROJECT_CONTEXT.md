# PROJECT_CONTEXT.md

> **المرجع المركزي للمشروع.** اقرأه أولاً في كل جلسة OpenCode جديدة قبل أي تعديل.
> **آخر تحديث:** 2026-11-14 — المرحلة 0 (تدقيق) مكتملة.

---

## 0. هوية المنتج

**SkillForge OS V5 — AI Skills Marketplace & Creation Workspace**

منصة تشغيل متكاملة لاكتشاف مهارات الذكاء الاصطناعي ونشرها وتنظيمها وتقييمها وإدارتها، بواجهة
مستوحاة من أنظمة التشغيل: Sidebar تفاعلي، Bento Grid، IDE Workspace داخل المتصفح، نظام رتب وسمعة،
وتحليلات — بالعربية والإنجليزية مع RTL كامل.

- **البداية:** المشروع كان `Nova` (starter ثنائي اللغة) في commit `b57a83f`.
- **القرار:** V5 يُبنى فوق أسس Nova (Stack، i18n، Theme، التوكنز، المكوّنات، الاختبارات).
- **الآن:** المرحلة 0 فقط (تدقيق وتوثيق). **لا كود تطبيقي تغيّر بعد.**
- **المرجع التفصيلي:** [`docs/phase-0-audit.md`](./docs/phase-0-audit.md).

النسخة الحالية (`/`, `/pricing`, `/dashboard` التسويقية) تُعد **V1 مؤقتة** وستُستبدل بشاشات V5.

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

## 3. الحالة الحالية (V1 + Phase 0)

| البند | القيمة |
| --- | --- |
| الفرع | `main` |
| آخر commit | `b57a83f` — أساس Nova |
| شجرة العمل | نظيفة |
| ملفات المصدر | 46 ملف `.ts/.tsx/.css` (20 مكوّن) |
| اعتماديات | 4 runtime / 18 dev |
| typecheck | ✅ 0 أخطاء |
| lint | ✅ 0 تحذيرات |
| tests | ✅ 12/12 |
| build | ✅ (`dist` ≈ 443K، CSS 7.1KB gzip) |

### ما يمكن البناء عليه فوراً

- رموز تصميم دلالية + Dark + تقليل الحركة + تركيز مرئي.
- قاموسان مُتحقَّقان نوعياً (`en.ts` / `ar.ts`) + `Intl` + تبديل `dir/lang` مُختبَر.
- `ThemeProvider`, `I18nProvider`, `ErrorBoundary`, `useSEO`, `useLocalStorage`, `useMediaQuery`.
- `Button`, `Card`, `Badge`, `Skeleton`, `Container`, `PageHeader`, `SectionHeading`.
- نمط طبقةخدمات + Hook تحميل بلا تسريبات (`useDashboard` + `AbortController`).
- `tests/test-utils.tsx` + `setup.ts` (matchMedia stub).

### ما سيتغيّر

- `/` التسويقية → **Overview Bento**.
- `/pricing` يُزال عند الاستبدال (محفوظ في Git).
- `/dashboard` → redirect إلى `/`.
- الثيم الافتراضي → داكن (مع إبقاء الفاتح كخيار).
- اسم التطبيق في `src/lib/env.ts` و`index.html` → SkillForge OS.

---

## 4. هيكل الملفات الحالي

```
config/  tsconfig + eslint
docs/    design-system.md · phase-0-audit.md
public/  favicon · manifest · robots · og-cover
src/
  components/{ui,layout,sections,dashboard,feedback}
  hooks/   useI18n · useTheme · useLocalStorage · useMediaQuery · useSEO · useDashboard
  layouts/ RootLayout
  lib/{i18n,theme} · content.ts · env.ts · utils.ts
  pages/   HomePage · PricingPage · DashboardPage · NotFoundPage
  services/http.ts · dashboard.ts
  styles/index.css
tests/     12 اختباراً
```

**البنية المستهدفة لـ V5** (app/features/data/store/types) موثّقة في `docs/phase-0-audit.md §7`.

---

## 5. القرارات المعمارية السارية

| القرار | السبب |
| --- | --- |
| Tailwind v4 CSS-first عبر `@theme inline` | رموز دلالية، لا ملف إعداد ضخم |
| Dark بالكلاس + سكربت مبكر في `index.html` | لا وميض، تفضيل المستخدم يتقدّم على النظام |
| i18n مخصص مُحكم الأنواع | حجم صغير + فشل البناء عند نقص مفتاح |
| React Router Data Router + `lazy` | تقسيم كود لكل مسار |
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

**V5 — Phase 0 (هذه الجلسة):**
- [x] تدقيق الكود الحالي وأدلة صحته (typecheck/lint/test/build).
- [x] تحليل الفجوة مقابل متطلبات V5 لكل وحدة.
- [x] تصميم نماذج البيانات والرتب والتخزين وMarkdown والحركة.
- [x] خريطة المسارات والبنية المستهدفة والمخاطر وبوابة قبول المرحلة 1.
- [x] تحديث PROJECT_CONTEXT و DEVELOPMENT_PLAN.
- [x] **لا تغيير في كود التطبيق** — فقط `docs/phase-0-audit.md` + هذا الملف + الخطة.

---

## 7. خريطة المراحل (V5)

| المرحلة | المحتوى | الحالة |
| --- | --- | --- |
| 0 | تدقيق + قرارات + توثيق | ✅ مكتملة |
| 1 | App Shell + Sidebar + Header + توكنز V5 + i18n | ⏳ التالية |
| 2 | Overview Bento (8 بطاقات) + Modal + XP/Rank | ⏳ |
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

---

## 9. طريقة الاستكمال

```bash
cd ~/Projects/ProfessionalApp
npm run dev        # http://localhost:5173
npm run typecheck && npm run lint && npm test && npm run build
```

قيادة العمل: `CONTINUE` | `PAUSE` | `STATUS` | `AUDIT` | `FIX` | `RESUME`.
