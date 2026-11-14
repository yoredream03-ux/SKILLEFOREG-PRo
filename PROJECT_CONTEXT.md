# PROJECT_CONTEXT.md

> **المرجع المركزي للمشروع.** اقرأ هذا الملف أولاً في أي جلسة OpenCode جديدة قبل تعديل الكود.
> آخر تحديث: 2026-11-14.

---

## 1. هدف المشروع

**Nova / ProfessionalApp** هو تطبيق واجهة أمامية احترافي (Frontend Product Starter) ثنائي اللغة
(العربية RTL + الإنجليزية LTR) مبني ليكون:

- نقطة انطلاق جاهزة للإنتاج لأي منتج SaaS أو لوحة تحكم أو موقع تعريفي.
- مرجعاً عملياً لنظام تصميم (Design System) قابل لإعادة الاستخدام.
- مثالاً على معايير هندسية: Type Safety، Clean Code، Accessibility، Performance، Testing، SEO.

الصفحات الحالية: الرئيسية، الأسعار، لوحة التحكم (بيانات تجريبية)، صفحة 404.

---

## 2. بيئة التشغيل (Termux / Android)

| العنصر | القيمة |
| --- | --- |
| الجهاز | Android 13 — arm64-v8a |
| Termux | googleplay.2026.10.09 (إصدار Google Play — قديم؛ يُفضّل F-Droid مستقبلاً) |
| Node.js | v24.17.0 (LTS من مستودع Termux) |
| npm | 11.17.0 |
| Git | 2.54.0 |
| OpenCode | v2.3.0 |
| المسار | `~/Projects/ProfessionalApp` |
| المساحة الحرة | ~54 GB |

لا يوجد `sudo`، ولا Docker، ولا حاسوب. كل الأوامر تعمل داخل Termux فقط.

---

## 3. التقنيات والإصدارات المثبّتة

| الحزمة | الإصدار | الدور |
| --- | --- | --- |
| react / react-dom | 19.3.1 | واجهة المستخدم |
| react-router-dom | 7.18.5 | التوجيه + lazy routes |
| typescript | 5.9.3 | الأنواع (strict) |
| vite | 7.3.8 | أداة البناء والتطوير |
| @vitejs/plugin-react | 5.2.0 | دعم React/Fast Refresh |
| tailwindcss / @tailwindcss/vite | 4.3.5 | نظام التنسيق (CSS-first) |
| lucide-react | 1.73.0 | الأيقونات |
| vitest | 3.2.7 | اختبارات الوحدة |
| @testing-library/react | 16.3.3 | اختبار المكوّنات |
| @testing-library/jest-dom | 7.0.1 | مُطابِقات DOM |
| @testing-library/user-event | 14.6.10 | محاكاة تفاعل المستخدم |
| jsdom | 27.4.0 | بيئة DOM للاختبار |
| eslint | 9.39.5 | فحص الكود (Flat Config) |
| typescript-eslint | 8.72.2 | قواعد TypeScript |
| eslint-plugin-jsx-a11y | 6.10.2 | قواعد سهولة الوصول |
| eslint-plugin-react-hooks | 7.1.1 | قواعد Hooks |

**قرار:** تم تجنّب أحدث الإصدارات الرئيسية (Vite 8، TypeScript 7) لصالح خطوط مستقرة ومُختبرة،
لأن البناء يتم على هاتف ولا يوجد مجال لهدر الوقت في عدم توافق الأدوات.

---

## 4. هيكل الملفات

```
ProfessionalApp/
├── config/                     # إعدادات TypeScript و ESLint
│   ├── eslint.config.js
│   ├── tsconfig.app.json
│   └── tsconfig.node.json
├── docs/
│   └── design-system.md        # مرجع الرموز والمكوّنات
├── public/                     # favicon, manifest, robots, og-cover
├── src/
│   ├── assets/                 # أصول ثابتة (فارغ حالياً)
│   ├── components/
│   │   ├── ui/                 # Button, Card, Badge, Container, SectionHeading, PageHeader, Skeleton
│   │   ├── layout/             # Navbar, Footer, Logo, ThemeToggle, LanguageToggle
│   │   ├── sections/           # Hero, StatBand, FeatureGrid, CtaBand
│   │   ├── dashboard/          # MetricCard, ActivityChart, ActivityList
│   │   └── feedback/           # ErrorBoundary + RouteErrorFallback
│   ├── hooks/                  # useI18n, useTheme, useLocalStorage, useMediaQuery, useSEO, useDashboard
│   ├── layouts/                # RootLayout (skip link + Navbar + Outlet + Footer)
│   ├── lib/
│   │   ├── i18n/               # en.ts, ar.ts, index.ts (ترجمة/تنسيق), context.ts, I18nProvider.tsx
│   │   ├── theme/              # context.ts, ThemeProvider.tsx
│   │   ├── content.ts          # بيانات المحتوى (ميزات، خطط، أسئلة، تنقّل)
│   │   ├── env.ts              # قراءة VITE_* بأنواع
│   │   └── utils.ts            # cn, externalLinkProps, assertNever
│   ├── pages/                  # HomePage, PricingPage, DashboardPage, NotFoundPage
│   ├── services/               # http.ts (fetch wrapper), dashboard.ts (بيانات تجريبية)
│   ├── styles/index.css        # رموز التصميم + Tailwind v4
│   ├── App.tsx                 # تعريف المسارات
│   └── main.tsx                # نقطة الدخول + المزوّدات
├── tests/                      # setup + test-utils + 3 ملفات اختبار
├── index.html
├── vite.config.ts
├── tsconfig.json
├── eslint.config.js
├── package.json
└── .env.example
```

---

## 5. القرارات المعمارية

| القرار | السبب |
| --- | --- |
| **Tailwind v4 CSS-first** (`@theme` بدون `tailwind.config.js`) | إعداد أقل، رموز دلالية عبر CSS Variables، تبديل مظهر فوري |
| **رموز دلالية** (`--background`, `--surface`, `--primary`…) | تغيير الهوية من مكان واحد، واتساق الوضعين الفاتح/الداكن |
| **الوضع الداكن بالكلاس** `.dark` + سكربت مبكر في `index.html` | احترام اختيار المستخدم فوق إعداد النظام، ومنع وميض المظهر (FOUC) |
| **i18n مخصص بدون مكتبة** | الحجم صغير، تحقق نوعي كامل على مفاتيح الترجمة، لا تبعية إضافية |
| **`Dictionary` type + `as const`** | أي مفتاح ناقص أو زائد في العربية يفشل عند `tsc` |
| **Context + Hooks للمزوّدات** | واجهة استهلاك بسيطة (`useI18n`, `useTheme`) واختبار سهل بـ `test-utils` |
| **React Router 7 Data Router + `lazy`** | تقسيم الكود لكل صفحة (Pricing/Dashboard حِزم منفصلة) |
| **طبقة `services/`** | عزل الوصول للبيانات؛ استبدال البيانات التجريبية بـ API حقيقي دون لمس الواجهة |
| **`useDashboard` مع AbortController** | إلغاء الطلبات القديمة عند تغيير النطاق، ومنع تحديث حالة مكوّن مُزال |
| **أيقونات Lucide مستوردة بالاسم** | Tree-shaking فعلي (تم التحقق: لا حِزمة أيقونات كاملة) |
| **بلا مكتبات حالة/نماذج/رسوم** | لا حاجة حالياً؛ الرسوم بـ CSS، والحالة محلية. تُضاف عند الحاجة الفعلية فقط |
| **`manualChunks` وظيفي** | فصل React/Router في حزمة vendor قابلة للتخزين المؤقت |
| **Termux: npm كمدير حزم فقط** | لا pnpm/yarn، تقليل استهلاك الذاكرة والوقت |

---

## 6. المهام المنجزة

- [x] فحص البيئة (Android/Termux/Node/Git/OpenCode/التخزين/المجلدات).
- [x] تثبيت Node.js LTS + npm داخل Termux.
- [x] إنشاء البنية الكاملة للمجلدات.
- [x] إعداد TypeScript strict + Path Alias (`@/*`) + Project References.
- [x] إعداد Vite 7 + React 19 + Tailwind 4 + Vitest.
- [x] إعداد ESLint 9 Flat Config + jsx-a11y + react-hooks.
- [x] نظام تصميم: رموز ألوان/ظلال/حركة، وضع داكن، تقليل الحركة، تركيز مرئي.
- [x] دعم كامل AR/EN مع RTL وتنسيق أرقام وعملات بـ `Intl`.
- [x] مكوّنات قابلة لإعادة الاستخدام (Button/Card/Badge/Container/SectionHeading/PageHeader/Skeleton).
- [x] التخطيط: Navbar متجاوب بقائمة جوال + Footer + Skip Link.
- [x] الصفحات: الرئيسية، الأسعار (خطط + FAQ)، لوحة تحكم (مؤشرات/رسم/جدول)، 404.
- [x] طبقة خدمات + Hook تحميل مع حالات تحميل/تحديث/خطأ/فراغ.
- [x] SEO ديناميكي لكل صفحة (`useSEO`) + Open Graph + manifest + robots.
- [x] Error Boundary + صفحة خطأ للمسارات.
- [x] 12 اختباراً (Button، i18n، الصفحة الرئيسية، تبديل اللغة/RTL) — كلها ناجحة.
- [x] `tsc -b` بدون أخطاء، `eslint .` بدون تحذيرات.
- [x] بناء إنتاجي ناجح + تحقق من الـ CSS الناتج + اختبار خادم المعاينة.
- [x] توثيق: README, ARCHITECTURE, DEVELOPMENT_PLAN, docs/design-system.md.
- [x] تهيئة Git وأول commit.

---

## 7. المهام المتبقية (مقترحة للجلسات القادمة)

- [ ] استبدال بيانات لوحة التحكم بـ API حقيقي عبر `src/services/http.ts`.
- [ ] إضافة مصادقة (Auth) وحماية المسارات إن لزم.
- [ ] اختبارات E2E (Playwright غير مناسب حالياً لـ Termux — يُنفّذ على CI).
- [ ] إضافة `sitemap.xml` عند معرفة رابط النشر النهائي.
- [ ] خطوط عربية محلية (Noto Kufi Arabic) بدل الاعتماد على خطوط النظام.
- [ ] ترجمة محتوى `docs/` أو توحيد لغتها.
- [ ] إعداد CI (GitHub Actions): typecheck + lint + test + build.

---

## 8. المشكلات المعروفة

1. **Termux من Google Play مهجور رسمياً** — قد تتأخر تحديثات الحزم. الحل لاحقاً: التثبيت من F-Droid.
2. **تحذير npm عند التثبيت**: حزمة `esbuild` لها postinstall غير مُعتمد (`allow-scripts`). تم التحقق يدوياً أن
   `require('esbuild')` يعمل على Android arm64 والبناء ناجح، فلا حاجة لتدخّل. إن ظهر خطأ مستقبلاً:
   `npm approve-scripts esbuild` ثم `npm rebuild esbuild`.
3. **تحذير إهمال eslint@9**: الإصدار مدعوم عملياً، لكن ESLint 10 متاح. الترقية مؤجلة لتجنب تغييرات إعداد
   غير ضرورية على الهاتف.
4. **SPA Routing**: الاستضافة الثابتة تحتاج إعادة توجيه لكل المسارات إلى `index.html` (موثّق في README).
5. **لا اختبار متصفح حقيقي**: التحقق جرى عبر jsdom + تحليل الحِزم. يجب فتح `npm run dev` على الهاتف ومعاينة
   الواجهة بصرياً.
6. **الخطوط**: نستخدم خطوط النظام (بدون طلب شبكة). مظهر العربية قد يختلف بين الأجهزة.

---

## 9. كيفية استكمال العمل في جلسة جديدة

```bash
cd ~/Projects/ProfessionalApp
npm run dev        # خادم التطوير على http://localhost:5173
npm run typecheck  # فحص الأنواع
npm run lint       # فحص الجودة
npm test           # الاختبارات
npm run build      # بناء إنتاجي إلى dist/
```

اكتب في بداية الجلسة: «اقرأ PROJECT_CONTEXT.md ثم أكمل المهمة …».
**حدّث هذا الملف** عند إضافة صفحة/مكوّن/تبعية أو تغيير قرار معماري.

---

## 10. الحالة الحالية

| البند | النتيجة |
| --- | --- |
| typecheck | ✅ 0 أخطاء |
| lint | ✅ 0 تحذير |
| tests | ✅ 12/12 |
| build | ✅ ناجح (~9 ثوانٍ) |
| gzip initial JS | ~117 KB (vendor 101 KB + app 16 KB) |
| حجم `dist/` | ~435 KB |
