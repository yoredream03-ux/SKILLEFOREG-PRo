# Nova — ProfessionalApp

A production-oriented, bilingual (Arabic RTL / English LTR) React application starter with a typed
design system, dark mode, animations and accessibility built in.

> Built and verified entirely inside Android Termux (arm64), no desktop required.

---

## العربية — البدء السريع

```bash
cd ~/Projects/ProfessionalApp
npm run dev
```

ثم افتح `http://localhost:5173` (أو عنوان الشبكة الذي يطبعه Vite لفتحه من متصفح الهاتف).

- **اللغات:** العربية والإنجليزية، مع تبديل فوري للاتجاه (RTL/LTR).
- **المظهر:** فاتح/داكن/حسب النظام، محفوظ في `localStorage` بدون وميض.
- **الصفحات:** الرئيسية، الأسعار، لوحة التحكم، 404.
- **الاختبارات:** `npm test` — 12 اختباراً.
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
| Routing | React Router (data router) | 7.18 |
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

## Project structure

```
config/        TypeScript + ESLint configuration
docs/          Design-system reference
public/        Static assets (favicon, manifest, robots, OG cover)
src/
  components/  ui | layout | sections | dashboard | feedback
  hooks/       useI18n, useTheme, useLocalStorage, useMediaQuery, useSEO, useDashboard
  layouts/     RootLayout
  lib/         i18n, theme, content data, env, utils
  pages/       Home, Pricing, Dashboard, NotFound
  services/    http client + mock dashboard endpoint
  styles/      design tokens and global CSS
tests/         setup, utils and specs
```

Full file-by-file documentation lives in [`PROJECT_CONTEXT.md`](./PROJECT_CONTEXT.md).

## Features

- **Design system** — semantic tokens (colour, elevation, radius, motion) exposed as Tailwind utilities.
- **Dark mode** — class-based, three-state preference (light/dark/system), no flash of wrong theme.
- **Bilingual + RTL** — one typed dictionary drives copy, `dir`, and `Intl` number/currency/date formatting.
- **Responsive** — mobile-first layouts from 320px to wide desktop.
- **Accessible** — skip link, semantic landmarks, visible focus rings, keyboard-friendly mobile menu,
  labelled charts with a screen-reader data table, `prefers-reduced-motion` support.
- **Resilient** — error boundary, route error element, loading/error/empty states, request cancellation.
- **Fast** — route-level code splitting, tree-shaken icons, vendor chunk caching.
- **SEO** — per-route title/description/canonical/OG metadata, manifest and robots.txt.
- **Typed end to end** — strict TypeScript, typed translation keys, typed mock API.

## Environment variables

Only `VITE_*` variables are exposed to the client. Never put secrets in them.

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_APP_NAME` | `Nova` | Brand name used in UI and metadata |
| `VITE_APP_URL` | `http://localhost:5173` | Base URL for canonical links |
| `VITE_ENABLE_ANALYTICS` | `false` | Feature flag |

## Deployment

`dist/` is a static SPA. The host **must rewrite unknown paths to `/index.html`**:

- Netlify: `/*  /index.html  200`
- Vercel: `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- Nginx: `try_files $uri $uri/ /index.html;`

## Documentation

- [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) — central project memory (Arabic)
- [ARCHITECTURE.md](./ARCHITECTURE.md) — layers, decisions, extension points
- [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) — phases and roadmap (Arabic)
- [docs/design-system.md](./docs/design-system.md) — tokens and component API

## License

Private starter. Add a licence of your choice before distributing.
