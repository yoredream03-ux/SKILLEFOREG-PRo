# Architecture — SkillForge OS V5

## 1. Overview

SkillForge OS V5 is a client-rendered single-page application with a **local-first** data model.
There is no backend, authentication, payment or cloud sync. The workspace lives in
`localStorage`; exports and timestamped backups are the portability and recovery story.

```
main.tsx
 └─ StrictMode
     └─ AppProviders
         ├─ ThemeProvider       (light / dark / system, pre-paint script)
         ├─ MotionProvider      (system / full / reduced)
         ├─ I18nProvider        (en / ar, dir, Intl formatting)
         ├─ AppDataProvider     (workspace reducer + persistence status)
         └─ ToastProvider       (live-region notifications)
             └─ ErrorBoundary   (render-error fallback)
                 └─ App → RouterProvider (createBrowserRouter)
                     └─ AppShell (skip link · Sidebar · Topbar · StorageBanner · <main>)
                         ├─ OverviewPage        /
                         ├─ MarketplacePage     /marketplace
                         ├─ MySkillsPage        /my-skills
                         ├─ BuilderPage         /builder
                         ├─ CommunityPage       /community
                         ├─ ProfilePage         /community/:profileId, /profile
                         ├─ AnalyticsPage       /analytics
                         ├─ CopyTextPage        /copy
                         ├─ SettingsPage        /settings
                         ├─ PlaceholderPage     /notifications, /help
                         └─ NotFoundPage        *
```

## 2. Layers and boundaries

| Layer | Location | Responsibility |
| --- | --- | --- |
| Entry | `src/main.tsx`, `src/App.tsx` | Bootstrap, providers, browser router |
| Shell | `src/app` | Route table, sidebar, topbar, storage banner, navigation |
| Features | `src/features/*` | One folder per screen/domain (`overview`, `marketplace`, `library`, `builder`, `community`, `analytics`, `settings`, `copytext`) |
| UI primitives | `src/components/ui` | Presentation only; no domain imports |
| Shared components | `src/components/{feedback,motion,dashboard,layout,sections}` | Cross-feature composition |
| Hooks | `src/hooks` | Reusable stateful behaviour (`useI18n`, `useTheme`, `useMotion`, `useSEO`, `useLocalStorage`, …) |
| Core lib | `src/lib` | i18n, taxonomy, rank, reviews, Markdown, analytics, backup, clipboard, download, date |
| State | `src/store` | Persisted `AppData`, reducer, import validation, provider |
| Domain types | `src/types/domain.ts` | `Skill`, `Review`, `UserProfile`, taxonomy unions |
| Demo data | `src/data` | 24 skills, profiles and reviews used as the labelled demo catalogue |
| Native shell | `android/`, `capacitor.config.ts`, `scripts/build-android.sh` | Wraps the same `dist/` output in a Capacitor 8 Android WebView; no remote URL or backend |

Rules of thumb:

- UI primitives never import feature or store code.
- Features read the workspace through `useAppData()` and mutate it through `useAppActions()`.
- Every user-visible string goes through the typed dictionary in `src/lib/i18n`.
- No feature writes to `localStorage` directly; use the store/backup helpers so errors and
  retention are handled consistently.

## 3. Routing

`src/app/routes.tsx` exports one `RouteObject[]` used by both `createBrowserRouter` in the browser
and `MemoryRouter`/`useRoutes` in tests. `AppShell` renders `<Outlet />`; the root route has an
`errorElement`. `/dashboard` redirects to `/` for old links; unknown paths render `NotFoundPage`.

Static hosts must rewrite unknown paths to `/index.html` (documented in README).

## 4. Persistence model

Storage keys use the `skillforge:v5:` prefix (`src/lib/env.ts`).

| Key | Contents |
| --- | --- |
| `skillforge:v5:data` | Versioned workspace: profile XP/reputation, library, progress, overrides, local skills, local reviews, helpful votes |
| `skillforge:v5:data:recovery` | Raw unreadable workspace payload preserved before defaults are used |
| `skillforge:v5:data:backup:*` | Up to three timestamped snapshots written before destructive imports/restores |
| `skillforge:v5:builder:workspace` | Builder drafts: skills, files, active ids, schema version |
| `skillforge:v5:builder:workspace:recovery` | Raw unreadable Builder payload |
| `skillforge:v5:builder:workspace:backup:*` | Up to three timestamped draft snapshots |

`src/lib/backup.ts` owns snapshot creation, newest-first listing, reading, deletion and the
three-snapshot retention cap. App data and Builder drafts share the helper with different prefixes.

### Load status

`loadAppDataResult` and `loadBuilderWorkspaceResult` return
`{ data/workspace, status, raw }` where `status` is `'ok' | 'empty' | 'corrupt' | 'version'`.
Corrupt/unsupported payloads are copied to the matching recovery key and are **not** overwritten
on mount. The global `StorageBanner` and the Builder page surface the recovery copy with export
and dismiss actions.

### Save status

`saveAppData` and `saveBuilderWorkspace` return `boolean`. `AppDataProvider` exposes
`saveStatus`, `lastSavedAt`, `retrySave`, `replaceData`, `resetData` and `dismissLoadWarning`.
`useBuilderWorkspace` exposes the equivalent Builder API. Import/reset/restore actions persist
**before** reporting success, so the UI never claims a write that storage rejected.

## 5. Import and restore hardening

`validateAppDataImport` is strict and all-or-nothing:

- Maximum file size **5 MB** (`MAX_IMPORT_BYTES`).
- Maximum **50** local skills, **100** local reviews.
- Skill content capped at **200k** characters; localized text, tags, requirements and ids bounded.
- Schema version must match; required numbers must be finite and in range.
- Library ids must exist; duplicates are rejected; local ids must not collide with demo ids.
- Overrides are limited to known keys, `patch` shape and a boolean `deleted`.
- Review ids, author+skill pairs and helpful ids are checked for duplicates and unknown references.
- Accepted payloads are re-parsed through `parseAppData`; any field the parser would drop is a
  rejection reason rather than silent data loss.

`parseBuilderWorkspace` applies the Builder limits (50 skills, 20 files per skill, 200k per file)
before an import is previewed. Both import dialogs show the source file name and size.

Restoring a backup runs the same validation, writes a safety snapshot of the current workspace
first, then replaces state through `replaceData`/`replaceWorkspace`. A failed write leaves the
current workspace untouched and shows an error.

## 6. Styling and design system

- Tailwind CSS v4 with the Vite plugin; **no `tailwind.config.js`** — configuration is CSS-first.
- Raw palette lives in `:root` / `.dark` as CSS custom properties; `@theme inline` maps them to
  utilities (`bg-surface`, `text-muted`, `border-border-subtle`, `shadow-card`, …).
- Semantic names are deliberate: components ask for “surface”, not “gray-100”.
- Dark-first light theme, OKLCH tokens, glass/Bento surfaces and motion tokens.
- `@custom-variant dark` is bound to the `.dark` class so the preference can override the OS.
- An inline script in `index.html` applies the stored theme before first paint.
- `npm run audit:contrast` recomputes WCAG ratios for every token pair and fails on regressions.

Details and token tables: [`docs/design-system.md`](./docs/design-system.md).

## 7. Internationalisation and RTL

- `Locale = 'en' | 'ar'`; `LOCALES` holds label, native label, direction and `Intl` locale.
- Feature dictionaries (`src/lib/i18n/<feature>/{en,ar}.ts`) are merged into one typed map;
  Arabic is checked against the English key union.
- `translate(locale, key, params)` interpolates `{param}` and falls back to English, then the key.
- `I18nProvider` persists the choice, updates `<html lang dir>`, and exposes `t`.
- Numbers, dates, percentages and relative times use `Intl` helpers; Arabic uses Latin digits
  (`ar-u-nu-latn`) for data density.
- Layout uses logical utilities (`ms-`, `pe-`, `start-`, `end-`) and `rtl:` variants, so mirroring
  is automatic.

## 8. Theming and motion

`ThemeProvider` resolves `light | dark | system` against `matchMedia`, persists the choice, and
toggles the `dark` class plus `color-scheme`. `MotionProvider` persists `system | full | reduced`
and sets `data-reduce-motion`; CSS and hooks both honour the preference. `useMediaQuery` is built
on `useSyncExternalStore`, so it stays correct in concurrent rendering.

## 9. Data flow

- `AppDataProvider` owns one reducer over the versioned workspace. Actions cover library toggles,
  favourites, skill edits/deletes/restores, local publish/remove, reviews and helpful votes.
- Derived selectors (`resolveSkills`, `resolveProfile`, `resolveReviews`, `deletedSkillCount`)
  merge demo data with local overrides without mutating stored demo records.
- Builder drafts are separate from published local skills: autosave writes the draft workspace;
  the explicit **Save** action publishes the active draft into `localSkills` in the workspace.
- Toasts are the transient feedback channel; persistent storage problems use the banner.

## 10. Error handling

1. **Render errors** — `ErrorBoundary` (class component) shows a localised fallback with
   reload/home actions.
2. **Route errors** — `errorElement` on the root route covers loader/render failures outside the
   boundary.
3. **Storage errors** — writes return `false`; the provider records `saveStatus: 'error'` and the
   global banner offers retry and export. Unreadable payloads are preserved and surfaced.
4. **Import errors** — validation returns a typed reason (`empty | json | version | shape | size |
   limits`) mapped to localised copy; nothing is applied partially.

## 11. Performance

- Route-level lazy loading is not required for this small demo; the app ships as one page chunk
  plus a vendor chunk split by `manualChunks` (React, React DOM, scheduler, Router).
- Icons are imported by name and tree-shaken.
- No runtime CSS-in-JS, animation library or state library.
- Global reduced-motion handling prevents expensive animation for users who opt out.
- Build target `es2022`, sourcemaps off for production.
- Current output: app JS ~354 kB raw / ~93 kB gzip; vendor ~315 kB raw / ~100 kB gzip;
  CSS ~76 kB raw / ~13 kB gzip.

## 12. Accessibility

- Skip link, one `<h1>` per page, ordered headings, landmarks (`header`, `nav`, `main`).
- Focus traps with restoration in modals and the mobile drawer; `Escape` closes both.
- Visible `:focus-visible` outline token; 24px+ touch targets, 44px-class primary controls.
- Charts expose a visually hidden data table; bars are decorative (`aria-hidden`).
- Status is conveyed by text + colour (badges include labels).
- Live-region toasts; persistent alerts use `role="alert"`.
- `jsx-a11y` rules enforced by ESLint.

## 13. Security

- Strict TypeScript; no `dangerouslySetInnerHTML`; Markdown is rendered to React elements with a
  safe subset and external links get `rel="noopener noreferrer"`.
- No secrets in the client bundle; only `VITE_*` values are read through `src/lib/env.ts`.
- `localStorage` access is wrapped; quota/private-mode failures degrade to in-memory state with a
  visible warning instead of silent loss.
- Imported JSON is validated and bounded before it reaches state or `Intl` formatting.
- Deployment headers (`public/_headers`, `vercel.json`) enforce CSP (including the hash of the
  pre-paint inline script), `frame-ancestors`/`X-Frame-Options: DENY`, HSTS, COOP, `nosniff` and
  restrictive referrer/permissions policies.

## 14. Testing strategy

- Unit: pure helpers (`appData` parsing/validation, rank, reviews, date, text, analytics, backup
  retention, i18n key parity).
- Component: UI primitives, Markdown safety, star rating/tabs keyboard behaviour.
- Integration: real route table inside all providers (`tests/test-utils.tsx`), covering navigation,
  marketplace filters, library, Builder editing/import/backup, settings import/reset/restore,
  storage corruption/save failure, copy-text fallbacks and the QA route sweep.
- `tests/setup.ts` supplies `matchMedia`, cleans up React trees and clears storage between tests.
- Current suite: **206 tests in 30 files**.

`npm run verify` is the release gate: typecheck → lint → tests → contrast audit → production build.

E2E (Playwright) is intentionally deferred because it is unreliable under Termux; run it in CI.

## 15. Extension points

| Goal | Where to change |
| --- | --- |
| New screen | `src/features/<name>`, register in `src/app/routes.tsx`, add dictionaries |
| New UI primitive | `src/components/ui` (no domain imports) |
| New persisted field | Extend `AppData`, bump `SCHEMA_VERSION`, update parser + strict import validation + tests |
| Real API | Replace the local store boundary with a service; keep the provider API stable |
| New language | Add dictionaries, extend `Locale`, add a `LOCALES` entry, add an RTL test |
| Rebrand | `src/lib/env.ts`, `index.html`, `public/favicon.svg`, tokens in `src/styles/index.css` |
| Auth | Add a provider next to theme/i18n, guard routes with a layout route |

## 16. Native Android shell (Capacitor)

- `capacitor.config.ts` defines `appId: com.skillforge.os`, `appName: SkillForge OS` and
  `webDir: dist`. The app loads the bundled assets over `https://localhost`; there is **no remote
  URL**, so the native app also works offline.
- `android/` is a standard Capacitor 8 project (AGP 8.13, Gradle 8.14.3, compile/target SDK 36,
  minSdk 24). Generated folders (`android/app/build`, `.gradle`, copied web assets and
  `local.properties`) are gitignored.
- `scripts/build-android.sh` runs `npm run build` → `cap sync android` → Gradle. It auto-selects an
  aarch64 AAPT2 when present in Termux; desktop and CI builds use the SDK's default AAPT2.
- Branding lives in `public/` (PWA icons) and `android/app/src/main/res/` (adaptive launcher icons,
  splash screens, dark status/navigation bars).
- `.github/workflows/android.yml` builds and verifies the debug APK on Ubuntu and uploads it as an
  artifact. Release signing with a real keystore is intentionally left to the owner.
