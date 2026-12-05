# SkillForge OS V5

A premium, local-first, bilingual (Arabic RTL / English LTR) workspace for discovering, building and
organising AI skills. Dark-first glass/Bento UI, fully typed, responsive from 360 px phones to wide
desktops.

> **Status:** website release ready. The production build, full test suite, contrast audit and
> GitHub Pages base-path build all pass. This is a polished local-first demo — there is no backend,
> auth, payments or cloud sync. Demo/local data is labelled in the UI.
>
> **Live site (after publishing):** <https://yoredream03-ux.github.io/SKILLEFOREG-PRO/>

Android/Capacitor files are retained for historical reference only and are **not** part of this
website release. No APK is built, installed or documented here.

---

## العربية — البدء السريع

```bash
cd ~/Projects/ProfessionalApp
npm install
npm run dev
```

ثم افتح `http://localhost:5173` (أو عنوان الشبكة الذي يطبعه Vite).

- **اللغات:** العربية والإنجليزية، مع تبديل فوري للاتجاه (RTL/LTR).
- **المظهر:** داكن افتراضياً، مع فاتح/حسب النظام، محفوظ في `localStorage` بلا وميض.
- **الصفحات:** نظرة عامة · السوق · مهاراتي · المنشئ · المجتمع والملفات · التحليلات · النسخ ·
  الإعدادات · الإشعارات والمساعدة (صفحتان نائبتان معلَّمتان `Roadmap · Planned`).
- **الاختبارات:** `npm test` — 206 اختباراً في 30 ملفاً.
- **التحقق الكامل:** `npm run verify` — أنواع + lint + اختبارات + تباين + بناء.
- **بناء GitHub Pages:** `npm run build:pages` — يضبط مسار `/SKILLEFOREG-PRO/` تلقائياً.

دليل النشر خطوة بخطوة: [`docs/github-pages-deployment.md`](./docs/github-pages-deployment.md).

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
| Tests | Vitest + Testing Library + jsdom | 4.1 / 16.3 / 27.4 |
| Lint | ESLint flat config + jsx-a11y + react-hooks | 9.39 |

## Requirements

- Node.js **22+**
- npm 10+

## Getting started

```bash
npm install
cp .env.example .env   # optional
npm run dev
```

Open <http://localhost:5173>.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Dev server with HMR on port 5173, exposed on the LAN |
| `npm run build` | Type-check then production build into `dist/` (root base path) |
| `npm run build:pages` | GitHub Pages build: auto-detects the repository base path, writes `404.html`, `sitemap.xml`, `robots.txt`, and verifies the artifacts |
| `npm run preview` | Serve the production build on port 4173 |
| `npm run typecheck` | `tsc -b` across app + config projects |
| `npm run lint` | ESLint over the whole repo |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Watch mode |
| `npm run audit:contrast` | Recompute WCAG contrast for every light/dark token pair |
| `npm run verify` | Release gate: typecheck, lint, tests, contrast audit and production build |

To preview the GitHub Pages build locally with the same base path:

```bash
npm run build:pages
VITE_BASE_PATH=/SKILLEFOREG-PRO/ npm run preview
# open http://127.0.0.1:4173/SKILLEFOREG-PRO/
```

## Project structure

```
config/        TypeScript + ESLint configuration
docs/          QA, deployment, audit results and design-system notes
public/        Static assets (brand icons, manifest, robots, OG cover, headers)
scripts/       contrast audit, Pages build/sitemap/verification helpers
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
tests/         setup, utils and 30 spec files (206 tests)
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
  instead of overwritten; failed writes surface a global retry/export banner. Changes sync across
  tabs.
- **Hardened import & backup restore** — 5 MB / 50 skills / 100 reviews limits, strict field and
  duplicate validation, three newest snapshots restorable from Settings and the Builder.
- **Community** — creator profiles, reviews, helpful votes, XP/rank/leaderboard, all local/demo.
- **Analytics** — activity series, category breakdown and review histogram, with screen-reader
  lists for every data point.
- **Settings** — theme, language, motion, JSON workspace export/import, restorable local backups
  and confirmed reset.
- **Copy Text** — dedicated utility page with a large paste/edit area, one-tap copy, live
  character/word counts and visible success or failure feedback.
- **Design system** — semantic OKLCH tokens exposed as Tailwind utilities; dark-first light theme.
- **Bilingual + RTL** — one typed dictionary drives copy, `dir`, and `Intl` formatting; logical
  properties throughout, pre-paint locale/direction to avoid an LTR flash.
- **Accessible** — skip link, focusable `main`, focus traps with restoration, RTL-aware arrow keys,
  live-region toasts, labelled charts, 24px+ touch targets and `prefers-reduced-motion` support.
- **Installable web app** — web manifest, maskable icons and standalone display mode.
- **Honest limits** — Notifications/Help are roadmap placeholders; reviews, profiles, XP and catalogue
  data are local/demo; no backend, auth or payments.

## Environment variables

Only `VITE_*` variables are exposed to the client. Never put secrets in them.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_APP_NAME` | `SkillForge OS` | Brand name used in UI and metadata |
| `VITE_APP_URL` | current origin | Base URL for canonical links |
| `VITE_ENABLE_ANALYTICS` | `false` | Feature flag |
| `VITE_BASE_PATH` | `/` | Vite base path. `npm run build:pages` sets it automatically |
| `SITE_URL` | auto-detected | Origin used for `sitemap.xml` and `robots.txt` |

## Deployment

### GitHub Pages (primary)

The repository ships with a Pages workflow at
[`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml). It builds with the
correct project-site base path and deploys the `dist/` artifact through GitHub Actions.

1. Push the website to the `main` branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow runs automatically. The site appears at
   <https://yoredream03-ux.github.io/SKILLEFOREG-PRO/>.

Full runbook, local checks and troubleshooting:
[`docs/github-pages-deployment.md`](./docs/github-pages-deployment.md).

The Pages build produces:

- `dist/index.html` and hashed `dist/assets/*`
- `dist/404.html` — SPA deep-link fallback (GitHub Pages serves it for unknown paths)
- `dist/sitemap.xml` and `dist/robots.txt`
- `dist/.nojekyll` — prevents Jekyll from ignoring asset folders
- the web manifest, PNG/SVG icons and OG cover

> GitHub Pages does not support custom response headers. The CSP/HSTS/frame headers in
> `public/_headers` and `vercel.json` apply to Cloudflare Pages/Vercel, not GitHub Pages.

### Cloudflare Pages

The repository is also ready for Cloudflare Pages:

- `wrangler.toml` — project name and `pages_build_output_dir = "dist"`.
- `public/_redirects` — `/* /index.html 200` SPA fallback.
- `public/_headers` — long-lived `/assets/*` caching, HTML revalidation, CSP, HSTS,
  `X-Frame-Options: DENY`, COOP, `nosniff`, referrer and permissions policies.

Build command: `npm run build`; output directory: `dist`; Node 22+. Full runbook:
[`docs/cloudflare-pages-deployment.md`](./docs/cloudflare-pages-deployment.md).

### Vercel

`vercel.json` contains the Vite build settings, the same SPA rewrite and the same security/cache
headers. Import the repository in Vercel and deploy; no extra configuration is required.

### Other hosts

- Netlify: `/*  /index.html  200` and the headers from `public/_headers`.
- Nginx: `try_files $uri $uri/ /index.html;`.

Without rewrites, the server returns 404 for deep links. Vite preview serves the in-app 404 with
HTTP 200 (SPA fallback), so HTTP status alone is not proof of a valid route.

> The CSP in `public/_headers` and `vercel.json` pins the hash of the inline pre-paint theme script
> in `index.html`. If that inline script changes, recompute the hash and update both files.

## Documentation

- [docs/github-pages-deployment.md](./docs/github-pages-deployment.md) — exact GitHub Pages publishing steps
- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) — central project memory (Arabic)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — layers, decisions, extension points
- [docs/final-report.md](./docs/final-report.md) — what works, what is demo, what is missing
- [docs/qa-audit-results.md](./docs/qa-audit-results.md) — PASS/FAIL audit evidence
- [docs/device-qa-checklist.md](./docs/device-qa-checklist.md) — 360px, RTL and TalkBack checklist
- [docs/design-system.md](./docs/design-system.md) — tokens and component API

## License

Private starter. Add a licence of your choice before distributing.
