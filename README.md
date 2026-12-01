# SkillForge OS V5

A premium, local-first, bilingual (Arabic RTL / English LTR) workspace for discovering, building and
organising AI skills. Dark-first glass/Bento UI, fully typed, and verified inside Android Termux.

> **Status:** all 8 delivery phases complete, plus Phase 2 reliability hardening (storage
> recovery, strict import limits, restorable local backups, confirmed backup deletion). This is a
> polished local-first demo — there is no backend, auth, payments or cloud sync. Demo/local data is
> labelled in the UI. A production-preview HTTP/asset sweep passed; device-only QA items still need
> a real Android run.
> See [`docs/final-report.md`](./docs/final-report.md) and [`docs/qa-audit-results.md`](./docs/qa-audit-results.md).
> Phase 2 hand-off: [`docs/phase-2-completion.md`](./docs/phase-2-completion.md).

---

## العربية — البدء السريع

```bash
cd ~/Projects/ProfessionalApp
npm run dev
```

ثم افتح `http://localhost:5173` (أو عنوان الشبكة الذي يطبعه Vite لفتحه من متصفح الهاتف).

- **اللغات:** العربية والإنجليزية، مع تبديل فوري للاتجاه (RTL/LTR).
- **المظهر:** داكن افتراضياً، مع فاتح/حسب النظام، محفوظ في `localStorage` بلا وميض.
- **الصفحات:** نظرة عامة · السوق · مهاراتي · المنشئ · المجتمع والملفات · التحليلات · الإعدادات ·
  الإشعارات والمساعدة (صفحتان نائبتان معلَّمتان `Roadmap · Planned`).
- **الاختبارات:** `npm test` — 200 اختباراً في 29 ملفاً.
- **التحقق الكامل:** `npm run verify` — أنواع + lint + اختبارات + تباين + بناء.
- **البناء:** `npm run build` — الناتج في `dist/`.

للتفاصيل الكاملة والمعمارية والقرارات، راجع [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).

---

## Stack

| Layer | Choice | Version |
| --- | --- | --- |
| UI | React + React DOM | 19.3 |
| Language | TypeScript (strict) | 5.9 |
| Build | Vite | 7.3 |
| Styling | Tailwind CSS (CSS-first) | 4.3 |
| Routing | React Router | 7.18 |
| Icons | Lucide | 1.73 |
| Tests | Vitest + Testing Library + jsdom | 3.2 / 16.3 / 27.4 |
| Lint | ESLint flat config + jsx-a11y + react-hooks | 9.39 |

## Requirements

- Node.js **20.19+** (verified on 24.17 LTS)
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env   # optional
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with HMR on port 5173, exposed on the LAN |
| `npm run build` | Type-check then production build into `dist/` |
| `npm run preview` | Serve the production build on port 4173 |
| `npm run typecheck` | `tsc -b` across app + config projects |
| `npm run lint` | ESLint over the whole repo |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Watch mode |
| `npm run audit:contrast` | Recompute WCAG contrast for every light/dark token pair |
| `npm run verify` | Release gate: typecheck, lint, tests, contrast audit and production build |

## Project structure

```
config/        TypeScript + ESLint configuration
docs/          QA checklist, audit results, final report, design system
public/        Static assets (favicon, manifest, robots, OG cover)
scripts/       audit-contrast.mjs (OKLCH → WCAG report)
src/
  app/         shell, sidebar, topbar, providers, navigation, routes
  components/  ui | layout | sections | dashboard | feedback | motion
  data/        demo profiles and the 24-skill catalogue
  features/    overview | marketplace | library | builder | community | analytics | settings | copytext
  hooks/       i18n, theme, storage, motion, count-up, debounce, SEO, dashboard
  lib/         i18n, taxonomy, rank, markdown, analytics, achievements, env, utils
  pages/       NotFound, Placeholder (legacy Nova pages remain unrouted)
  services/    mock dashboard endpoint + HTTP client
  store/       persisted app data, reducer, storage keys
  styles/      design tokens and global CSS
tests/         setup, utils and 29 spec files (200 tests)
```

Legacy Nova marketing modules (`HomePage`, `PricingPage`, `DashboardPage`, `RootLayout`) are kept for
reference but are **not referenced by the route table**.

## Features

- **Marketplace** — 24 labelled demo skills, search, category/language/level filters, sorting and a
  vault (“My Vault”), with empty and no-results states.
- **Library** — owned skills, favourites, in-library/installed state, edit and confirmed delete with Undo.
- **Builder IDE** — editor + live Markdown preview + file explorer, drafts persisted locally,
  export/import validated and safe (no raw HTML rendering), with restorable draft snapshots.
- **Reliable local storage** — corrupt or unsupported payloads are preserved under recovery keys
  instead of overwritten; failed writes surface a global retry/export banner.
- **Hardened import & backup restore** — 5 MB / 50 skills / 100 reviews limits, strict field and
  duplicate validation, three newest snapshots restorable from Settings and the Builder.
- **Community** — creator profiles, reviews, helpful votes, XP/rank/leaderboard, all local/demo.
- **Analytics** — activity series, category breakdown and review histogram.
- **Settings** — theme, language, motion, JSON workspace export/import, restorable local backups
  and confirmed reset.
- **Copy Text** — dedicated utility page with a large paste/edit area, one-tap copy, live
  character/word counts and visible success or failure feedback (with an Android-safe clipboard fallback).
- **Design system** — semantic OKLCH tokens exposed as Tailwind utilities; dark-first light theme.
- **Bilingual + RTL** — one typed dictionary drives copy, `dir`, and `Intl` formatting; logical
  properties throughout, pre-paint locale/direction to avoid an LTR flash.
- **Accessible** — skip link, focusable `main`, focus traps with restoration, RTL-aware arrow keys,
  live-region toasts, labelled charts, 24px+ touch targets and `prefers-reduced-motion` support.
- **Honest limits** — Notifications/Help are roadmap placeholders; reviews, profiles, XP and catalogue
  data are local/demo; no backend, auth or payments.

## Environment variables

Only `VITE_*` variables are exposed to the client. Never put secrets in them.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_APP_NAME` | `SkillForge OS` | Brand name used in UI and metadata |
| `VITE_APP_URL` | `http://localhost:5173` | Base URL for canonical links |
| `VITE_ENABLE_ANALYTICS` | `false` | Feature flag |

## Deployment

`dist/` is a static SPA. The host **must rewrite unknown paths to `/index.html`**:

- Netlify: `/*  /index.html  200`
- Vercel: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- Nginx: `try_files $uri $uri/ /index.html;`

Without rewrites, the server returns 404 for deep links. Vite preview serves the in-app 404 with
HTTP 200 (SPA fallback), so HTTP status alone is not proof of a valid route.

## Documentation

- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) — central project memory (Arabic)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — layers, decisions, extension points
- [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) — phases and roadmap (Arabic)
- [docs/final-report.md](./docs/final-report.md) — what works, what is demo, what is missing
- [docs/qa-audit-results.md](./docs/qa-audit-results.md) — PASS/FAIL audit evidence
- [docs/device-qa-checklist.md](./docs/device-qa-checklist.md) — 360px, RTL and TalkBack checklist
- [docs/design-system.md](./docs/design-system.md) — tokens and component API

## License

Private starter. Add a licence of your choice before distributing.
