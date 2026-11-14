# Architecture

## 1. Overview

Nova is a client-rendered single-page application. There is no backend in this repository; data access
is isolated behind `src/services/` so a real API can be introduced without touching UI code.

```
main.tsx
 └─ StrictMode
     └─ ThemeProvider          (light / dark / system)
         └─ I18nProvider       (locale, dir, translations)
             └─ ErrorBoundary  (render-error fallback)
                 └─ App → RouterProvider (createBrowserRouter)
                     └─ RootLayout  (skip link · Navbar · <main> · Footer · ScrollRestoration)
                         ├─ HomePage      (eager)
                         ├─ PricingPage   (lazy chunk)
                         ├─ DashboardPage (lazy chunk)
                         └─ NotFoundPage  (catch-all)
```

## 2. Layers and boundaries

| Layer | Location | May depend on | Responsibility |
| --- | --- | --- | --- |
| Entry | `src/main.tsx`, `src/App.tsx` | everything | Bootstrap, providers, route table |
| Layout | `src/layouts` | components, hooks | Page chrome and landmarks |
| Pages | `src/pages` | components, hooks, services | Compose screens, own SEO metadata |
| Sections / domain components | `src/components/{sections,dashboard}` | ui, lib, hooks | Feature-specific composition |
| UI primitives | `src/components/ui` | lib/utils only | Presentation, no domain knowledge |
| Hooks | `src/hooks` | lib, services | Reusable stateful behaviour |
| Domain/data | `src/services` | lib/i18n types | Fetching, mock data, domain types |
| Core lib | `src/lib` | — | i18n, theme, content data, env, utils |

Rules of thumb:

- UI primitives never import `services/` or page state.
- Pages never call `fetch` directly; they use hooks that call services.
- Translation keys are only defined in `src/lib/i18n/en.ts`; `ar.ts` is type-checked against it.

## 3. Routing

`createBrowserRouter` with a single root route and an `errorElement`. The `lazy` route property loads
Pricing and Dashboard on demand, producing separate chunks. `ScrollRestoration` restores scroll on
back/forward navigation. Any unknown path renders `NotFoundPage` with a 404 SEO title.

Static hosts must rewrite unknown paths to `/index.html` (documented in README).

## 4. Styling and design system

- Tailwind CSS v4 with the Vite plugin; **no `tailwind.config.js`** — configuration is CSS-first.
- Raw palette lives in `:root` / `.dark` as CSS custom properties; `@theme inline` maps them to
  Tailwind utilities (`bg-surface`, `text-muted`, `border-border-subtle`, `shadow-card`, …).
- Semantic names are deliberate: a component asks for "surface", not "gray-100".
- Motion tokens (`--animate-fade-up`, `--animate-scale-in`) plus a global reduced-motion override.
- Dark mode uses `@custom-variant dark` bound to the `.dark` class so preference can override the OS.
- An inline script in `index.html` applies the stored theme before first paint.

Details and token tables: [`docs/design-system.md`](./docs/design-system.md).

## 5. Internationalisation and RTL

- `Locale = 'en' | 'ar'`; `LOCALES` holds label, native label, direction and `Intl` locale.
- `translate(locale, key, params)` interpolates `{param}` and falls back to English, then to the key.
- `I18nProvider` persists the choice (`nova-lang`), updates `<html lang dir>`, and exposes `t`.
- All numbers, currency, percentages, weekdays and times go through `Intl` helpers in
  `src/lib/i18n/index.ts` — never manual string concatenation.
- Arabic uses Latin digits (`ar-u-nu-latn`) for data density.
- Layout uses logical utilities (`ms-`, `pe-`, `start-`, `end-`) and `rtl:` variants for directional
  icons, so mirroring is automatic.

## 6. Theming

`ThemeProvider` resolves `light | dark | system` against `matchMedia`, persists to `nova-theme`, and
toggles the `dark` class plus `color-scheme` on `<html>`. `useMediaQuery` is built on
`useSyncExternalStore`, so it stays correct in concurrent rendering.

## 7. Data flow

`useDashboard` owns the page state machine: `loading → success | error`, with `refreshing` when a
previous snapshot exists. Each effect creates an `AbortController`; changing the range or unmounting
cancels the request. Errors are surfaced with retry. The service returns typed domain objects
(`Metric`, `ChartPoint`, `ActivityEvent`) and translation **keys**, not display strings.

`src/services/http.ts` is the future real-API entry point: timeouts, caller abort, `ApiError`, JSON
validation and `same-origin` credentials.

## 8. Error handling

Two complementary layers:

1. **Render errors** — `ErrorBoundary` (class component) catches anything below it and shows a
   localised fallback with reload/back-home actions.
2. **Route errors** — `errorElement` on the root route covers loader/render failures outside the
   boundary.

Async failures are handled explicitly in hooks; the dashboard shows an inline alert with retry.

## 9. Performance

- Route-level code splitting (`PricingPage`, `DashboardPage` are separate chunks).
- Vendor chunk split via a function-based `manualChunks` (React, React DOM, scheduler, Router).
- Icons imported by name — verified tree-shaken (no full icon bundle in output).
- No runtime CSS-in-JS, no animation library, no state library.
- `motion-reduce` and global reduced-motion rule prevent expensive animation for users who opt out.
- Build target `es2022`, sourcemaps off for production.

Current output: app chunk ~47 kB raw / ~16 kB gzip; vendor ~317 kB raw / ~101 kB gzip.

## 10. Accessibility

- Skip-to-content link, one `<h1>` per page, ordered headings, landmarks (`header`, `nav`, `main`, `footer`).
- Mobile menu: `aria-expanded`, `aria-controls`, closes on navigation and on `Escape`.
- Visible `:focus-visible` outline token, 44px-class touch targets on primary controls.
- Charts expose a visually hidden data table; bars are decorative (`aria-hidden`).
- Status conveyed by text + colour (badges include labels).
- `jsx-a11y` rules enforced by ESLint.

## 11. Security

- Strict TypeScript; no `dangerouslySetInnerHTML`; user-facing strings rendered as text.
- External links use `target="_blank"` + `rel="noopener noreferrer"` (`externalLinkProps`).
- No secrets in the client bundle; only `VITE_*` values are read, through `src/lib/env.ts`.
- `localStorage` access wrapped in try/catch (private mode safe).
- API wrapper sets `credentials: 'same-origin'` and enforces timeouts.

## 12. Testing strategy

- Unit: pure helpers (`translate`, `format*`, `detectLocale`).
- Component: `Button` states; `HomePage` headings and CTA.
- Integration: language toggle updates provider, `<html dir/lang>` and copy (RTL contract).
- `tests/test-utils.tsx` renders inside all providers and a `MemoryRouter`.
- jsdom lacks `matchMedia`; `tests/setup.ts` provides a stable implementation and resets storage.

E2E (Playwright) is intentionally deferred: it is unreliable under Termux. Run it in CI instead.

## 13. Extension points

| Goal | Where to change |
| --- | --- |
| New page | `src/pages`, register in `src/App.tsx`, add SEO keys in both dictionaries |
| New UI primitive | `src/components/ui` (no domain imports) |
| Real API | Replace mock body in `src/services/dashboard.ts` with `request<T>()` |
| New language | Add dictionary, extend `Locale`, add `LOCALES` entry, add RTL test |
| Rebrand | `src/lib/env.ts`, `index.html`, `public/favicon.svg`, tokens in `src/styles/index.css` |
| Auth | Add provider next to theme/i18n, guard routes with a layout route |
