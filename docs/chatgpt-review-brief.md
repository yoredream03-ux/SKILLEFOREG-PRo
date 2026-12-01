# SkillForge OS V5 — External Review Brief

> **Purpose:** give an external reviewer (ChatGPT or a human) everything needed to understand
> this project, its structure and its current progress without cloning the repository.
>
> **Generated:** 2026-11-24 · **Workspace:** `~/Projects/ProfessionalApp` (Termux on Android)
> **Repo:** local git only — **there is no remote**, so the reviewer needs this file (and any
> source files you choose to attach).
>
> **Attach alongside this file (optional, in this order of usefulness):**
> `package.json`, `src/`, `tests/`, `README.md`, `docs/final-report.md`.
> The whole `src/` tree is ~980 KB / 129 files, so attaching it is practical.

---

## Suggested prompt for ChatGPT

> You are a senior React + TypeScript reviewer. The attached brief describes **SkillForge OS V5**,
> a local-first SPA. Review it for: (1) correctness and completeness of the uncommitted
> **Copy Text** feature described in §8, (2) soundness of the architecture and state/i18n
> conventions in §5–§7, (3) accessibility risks, (4) test quality and gaps, and (5) anything that
> should block committing the current working tree. Ask for specific files if you need them.
> Be concrete: cite files, propose patches, and separate "must fix" from "nice to have".

---

## 1. Snapshot

| Item | Value |
| --- | --- |
| Product | **SkillForge OS V5** — AI skills marketplace & creation workspace |
| Branch | `feat/skillforge-os-v5` |
| HEAD | `f668623 docs: align README and QA counts with V5 reality` |
| Working tree | **Dirty** — Copy Text feature complete but uncommitted (see §8) |
| Runtime | Node 24.17.0 · npm 11.17.0 · Android 13 / Termux (arm64) |
| Framework | React 19.3 · TypeScript 5.9 (strict) · Vite 7.3 · Tailwind 4.3 · React Router 7.18 |
| Size | 129 `.ts/.tsx` files · 13,905 lines in `src/` · 29 test files |
| Dependencies | **4 runtime** (`react`, `react-dom`, `react-router-dom`, `lucide-react`) · 18 dev |
| Verification (today) | `typecheck` ✅ · `lint` ✅ · **200/200 tests** ✅ · `build` ✅ |
| Backend | **None.** Everything persists to `localStorage`; demo data is labelled in the UI |

Build output measured today: `index.html` 3.23 kB (1.19 gzip) · CSS 76.01 kB (13.07) ·
app JS 360.74 kB (94.11) · vendor 314.91 kB (100.23) · 2,219 modules.

---

## 2. What the product is

An OS-styled, bilingual (English / Arabic + full RTL) single-page app for discovering, organising,
building and reviewing AI “skills”. Eight delivery phases are complete (Phase 0–8):

- App shell: collapsible sidebar, mobile drawer, topbar, command-style navigation.
- **Overview** — Bento dashboard with rank/XP, leaderboard, library and 8 skill cards.
- **Marketplace** — 24-skill demo catalogue, search (debounced), category/level filters, sorting,
  vault (“favourites”), skill details with safe Markdown.
- **My Skills** — owned / saved / vault tabs with real counts.
- **Builder** — in-browser IDE: explorer, editor, live preview, local publish, JSON/Markdown I/O.
- **Community** — creator profiles, reviews with stars, helpful votes, XP leaderboard, achievements.
- **Analytics** — six metrics, 12-week review chart, category split, rating histogram (no chart lib).
- **Settings** — theme, language, motion preference, workspace export/import, confirmed reset.
- **Copy Text** — small utility page; the current uncommitted work (§8).

**What it is not:** no backend, auth, payments, cloud sync, or public reviews. Demo data is clearly
badged. `/notifications` and `/help` are honest “Roadmap · Planned” placeholders.

---

## 3. Stack, scripts and conventions

```bash
npm run dev        # Vite dev server on 0.0.0.0:5173
npm run typecheck  # tsc -b (strict, no emit)
npm run lint       # ESLint 9 flat config + jsx-a11y + react-hooks
npm test           # vitest run (jsdom, 2 workers, 60s timeouts)
npm run build      # tsc -b && vite build
npm run preview    # production preview on :4173
npm run audit:contrast  # scripts/audit-contrast.mjs
```

Non-negotiables enforced by convention (and partly by tooling):

- **No new dependencies** without documented justification (phone-class hardware).
- Strict TypeScript; no `dangerouslySetInnerHTML`; Markdown goes through a token parser.
- All user data reads from `localStorage` are defensive (corrupt JSON / wrong version → defaults).
- Every visible control must actually work; destructive actions need confirmation.
- RTL is automatic via logical utilities (`ms-`, `pe-`, `start-`, `end-`, `rtl:` variants).
- Motion must respect `prefers-reduced-motion` **and** the app-level motion preference.
- Tests render the real route table via `renderApp()`; interactions use
  `userEvent.setup({ delay: null })`.

---

## 4. Repository map

```
ProfessionalApp/
├── config/                 tsconfig.app.json · tsconfig.node.json · eslint.config.js
├── docs/                   design-system.md · phase-0-audit.md · final-report.md
│                           qa-audit-results.md · device-qa-checklist.md · (this brief)
├── public/                 favicon.svg · og-cover.svg · robots.txt · site.webmanifest
├── scripts/                audit-contrast.mjs
├── src/
│   ├── app/                App.tsx (router) · AppShell · Sidebar · Topbar · Brand
│   │                       navigation.ts (nav model) · routes.tsx (single route table)
│   │                       providers.tsx (global provider stack)
│   ├── components/
│   │   ├── ui/             19 primitives: Button, Modal, Tabs, Toast, Textarea, Select,
│   │   │                   Input, Card, Badge, Progress, StarRating, MarkdownView, …
│   │   ├── feedback/       ErrorBoundary + route error fallback
│   │   ├── motion/         PointerGlow
│   │   ├── layout/         LanguageToggle + ThemeToggle (active); Navbar/Footer (legacy)
│   │   ├── sections/       LEGACY marketing sections (used only by unrouted HomePage)
│   │   └── dashboard/      LEGACY dashboard widgets (used only by unrouted DashboardPage)
│   ├── data/               skills.ts (24) · demo.ts (6 profiles) · reviews.ts (8)
│   ├── features/
│   │   ├── overview/       OverviewPage, SkillCard, RankCard, XpBar, LeaderboardCard,
│   │   │                   LibraryCard, SkillDetailModal, EditSkillModal, DeleteSkillModal
│   │   ├── marketplace/    MarketplacePage, filterSkills.ts (pure filter/sort)
│   │   ├── library/        MySkillsPage
│   │   ├── builder/        BuilderPage, EditorPanel, PreviewPanel, builderStore.ts,
│   │   │                   useBuilderWorkspace.ts
│   │   ├── community/      CommunityPage, ProfilePage, ReviewList, achievementIcons.ts
│   │   ├── analytics/      AnalyticsPage
│   │   ├── settings/       SettingsPage
│   │   └── copytext/       CopyTextPage.tsx            ← current work
│   ├── hooks/              useI18n, useTheme, useMotion, useLocalStorage, useMediaQuery,
│   │                       useSEO, useCountUp, useDebouncedValue (useDashboard is legacy-only)
│   ├── lib/
│   │   ├── i18n/           typed dictionaries (10 namespaces, 663 unique keys)
│   │   ├── theme/          ThemeProvider (light/dark/system)
│   │   ├── motion/         MotionProvider (system/reduced)
│   │   ├── markdown.ts     dependency-free safe tokenizer
│   │   ├── reviews.ts      merge/average/validate/helpful (pure)
│   │   ├── analytics.ts    weeks/histogram/category math (pure)
│   │   ├── rank.ts         Bronze/Silver/Gold/Diamond from XP
│   │   ├── taxonomy.ts     12 categories · 6 identity colours · levels
│   │   ├── achievements.ts · download.ts · content.ts · env.ts · utils.ts
│   │   ├── clipboard.ts    Clipboard API + execCommand fallback   ← current work
│   │   └── text.ts         grapheme/word counting                 ← current work
│   ├── pages/              NotFoundPage, PlaceholderPage,
│   │                       LEGACY HomePage/PricingPage/DashboardPage (unrouted)
│   ├── services/           http.ts + dashboard.ts (legacy mock API layer)
│   ├── store/              appData.ts (reducer) · AppDataProvider.tsx · keys.ts
│   ├── styles/             index.css (OKLCH tokens, motion utilities, reduced motion)
│   └── types/              domain.ts (Skill, UserProfile, Rank, Review, …)
└── tests/                  24 spec files · setup.ts · test-utils.tsx
```

`src/layouts/RootLayout.tsx`, `components/sections/*`, `components/dashboard/*` and the three legacy
pages are **not referenced by the router**; they remain for reference and their tests stay green.

---

## 5. Runtime architecture

```
main.tsx
└─ StrictMode
   └─ AppProviders                    src/app/providers.tsx
      ├─ ThemeProvider                light | dark | system → .dark class
      ├─ MotionProvider               system | reduced → data-reduce-motion
      ├─ I18nProvider                 locale, dir, t(), <html lang dir>
      ├─ AppDataProvider              reducer + localStorage persistence
      └─ ToastProvider                aria-live toast stack
         └─ ErrorBoundary
            └─ App → createBrowserRouter(routes)
               └─ AppShell (skip link, sidebar, topbar, <main tabIndex=-1>)
                  └─ routed page
```

**Routes** (`src/app/routes.tsx`, also used by tests):

| Path | Screen |
| --- | --- |
| `/` | Overview |
| `/marketplace` | Marketplace |
| `/my-skills` | My Skills |
| `/builder` | Builder IDE |
| `/community` | Community |
| `/community/:profileId` | Creator profile (404 state for unknown ids) |
| `/analytics` | Analytics |
| `/copy` | Copy Text |
| `/settings` | Settings |
| `/profile` | Live local profile |
| `/notifications`, `/help` | Honest placeholders |
| `/dashboard` | Redirect → `/` |
| `*` | Not found |

**Persistence** — all keys share the `skillforge:v5:` prefix:

| Key | Contents |
| --- | --- |
| `data` | Library, favourites, progress, XP, local skills, reviews, helpful votes (`schemaVersion: 1`) |
| `builder:workspace` | Builder drafts and file tree |
| `theme` | Theme preference |
| `locale` | Language (`en` / `ar`) |
| `motion` | Motion preference |
| `sidebar-collapsed` | Sidebar state |

**State model:** one reducer in `src/store/appData.ts` with actions such as `library/toggle`,
`skill/save`, `skill/delete`, `skill/restore`, `skill/localPublish`, `review/save`, `data/replace`,
`data/reset`. Deletes are overrides (undoable), not physical removal. Import/export is strict:
`exportAppData` + `validateAppDataImport` reject empty, malformed, wrong-version or partial files
without mutating state.

**i18n:** `Locale = 'en' | 'ar'`; `LOCALES` carries label, direction and `Intl` locale. Dictionaries
are split by namespace (`shell`, `overview`, `marketplace`, `library`, `builder`, `community`,
`analytics`, `settings`, `copy`, plus the legacy `en.ts/ar.ts`). The Arabic dictionary is typed as
`Record<TranslationKey, string>`, so a missing key fails the build. `translate()` interpolates
`{param}` and falls back EN → key. Arabic uses Latin digits (`ar-u-nu-latn`) for data density.

---

## 6. Feature inventory and progress

| Feature | Route | State | Key source | Tests |
| --- | --- | --- | --- | --- |
| App shell / nav / theme / RTL | all | ✅ Done | `src/app/*`, `lib/theme`, `lib/motion` | `shell.test.tsx` (13) |
| Overview Bento + XP/rank + modals | `/` | ✅ Done | `features/overview/*`, `lib/rank.ts` | `overview.test.tsx` (6), `rank.test.ts` (8) |
| Marketplace + filters + vault | `/marketplace` | ✅ Done | `features/marketplace/*` | `marketplace.test.tsx` (6), `marketplace-filter.test.ts` (9) |
| My Skills | `/my-skills` | ✅ Done | `features/library/MySkillsPage.tsx` | `library.test.tsx` (3) |
| Builder IDE + safe Markdown | `/builder` | ✅ Done | `features/builder/*`, `lib/markdown.ts` | `builder.test.tsx` (10), `builder-store.test.ts` (8), `markdown.test.tsx` (4) |
| Community / profiles / reviews | `/community`, `/profile` | ✅ Done (local) | `features/community/*`, `lib/reviews.ts` | `community.test.tsx` (5), `reviews.test.ts` (8) |
| Analytics | `/analytics` | ✅ Done (local) | `features/analytics/*`, `lib/analytics.ts` | `analytics.test.ts` (3) |
| Settings + data management | `/settings` | ✅ Done | `features/settings/*`, `store/*` | `analytics-settings.test.tsx` (4), `workspace-import.test.ts` (5), `appData.test.ts` (10) |
| **Copy Text** | `/copy` | 🟡 **Complete, uncommitted** | `features/copytext/*`, `lib/clipboard.ts`, `lib/text.ts` | `copy-text.test.tsx` (8), `clipboard.test.ts` (6), `text.test.ts` (2) |
| Design-system primitives | — | ✅ Done | `components/ui/*` | `button.test.tsx` (3), `tabs.test.tsx` (2), `star-rating.test.tsx` (2) |
| i18n contract | — | ✅ Done | `lib/i18n/*` | `i18n.test.ts` (6) |
| Route/aria sweep | all | ✅ Done | — | `qa.test.tsx` (14 routes × EN+AR + keyboard) |

Test totals: **200 tests in 29 files**, all passing. Phase 2 hardening adds
`import-hardening`, `storage-recovery`, `backup`, and `backup-restore` specs plus extra Builder
backup cases; the per-file table below predates those additions.

---

## 7. Design system, accessibility and quality rules

- Tailwind v4, **CSS-first** (`@theme inline`); no `tailwind.config.js`. Semantic tokens only
  (`bg-surface`, `text-muted`, `border-border-subtle`, `shadow-card`, …), defined as OKLCH in
  `src/styles/index.css`. Dark is default; light is opt-in. Pre-paint script in `index.html`
  prevents a theme/locale flash.
- 19 reusable primitives in `components/ui`; primitives never import feature or store code.
- Accessibility: skip link, one `h1` per route, focus trap + restore in `Modal`, Escape closes
  modal/drawer, `aria-current`, `aria-pressed`, `role="status"` toasts, labelled charts with hidden
  data tables, `focus-visible` rings, 24px+ targets, reduced-motion support. `jsx-a11y` is enforced
  by ESLint; `qa.test.tsx` asserts every visible button/link has an accessible name in both locales.
- Motion is CSS + rAF only: stagger, header blur-on-scroll, drawer slide (LTR/RTL keyframes),
  button ripple, pointer glow (fine pointers only), theme cross-fade. All gated by reduced motion.
- Security: no raw HTML rendering; link allow-list (`http(s)`, `mailto`, `/`, `#`, rejecting `//`);
  `noopener noreferrer` on external links; only `VITE_*` env values are read.

---

## 8. Current work in progress — Copy Text utility

### 8.1 What already existed before this session

A working page (`CopyTextPage`) with: textarea, live counts, Copy + Clear buttons, inline status,
toast, `copyText()` with an `execCommand` fallback, EN/AR dictionaries, route + sidebar entry
(badged “New”), and three tests. All green.

### 8.2 Defects found and fixed

| # | Defect | Fix |
| --- | --- | --- |
| 1 | Character count used `text.length` (UTF-16 units): `🙂` = 2, `👨‍👩‍👧‍👦` = 11, `e`+combining accent = 2 | New `src/lib/text.ts`: grapheme-cluster counting via `Intl.Segmenter`, code-point fallback |
| 2 | English showed “1 words”; Arabic plural agreement was wrong (`3 كلمة`) | `copy.count` switched to label form: `Characters: 4 · Words: 2` / `المحارف: 4 · الكلمات: 2` |
| 3 | Legacy clipboard path stole focus (keyboard closes on mobile) and iOS zoomed the viewport (<16px field) | Restore previous focus, `font-size: 16px`, `tabindex="-1"`, temp node always removed |
| 4 | Rapid double-tap could copy twice and stack toasts | In-flight ref guard + `isLoading` / `aria-busy` on the button |
| 5 | Reset timer survived edits and clears | Centralised `resetStatus` / `scheduleReset`; timer ref nulled after firing |
| 6 | No keyboard path for the primary action | `Ctrl/⌘ + Enter` copies from the textarea; button exposes `aria-keyshortcuts` + visual `Ctrl/⌘ ↵` hint (desktop only) |
| 7 | Keyboard hint could bidi-reorder in RTL | `dir="ltr"` on the `<kbd>` |

### 8.3 Files

Modified (untracked feature files):
`src/features/copytext/CopyTextPage.tsx`, `src/lib/clipboard.ts`,
`src/lib/i18n/copy/en.ts`, `src/lib/i18n/copy/ar.ts`, `tests/copy-text.test.tsx`.

Added: `src/lib/text.ts`, `tests/text.test.ts`, `tests/clipboard.test.ts`.

**Untouched:** the eight tracked files that were already modified before this session
(`README.md`, `Sidebar.tsx`, `navigation.ts`, `routes.tsx`, `i18n/index.ts`, `shell/en.ts`,
`shell/ar.ts`, `qa.test.tsx`). `git diff --stat` is unchanged.

### 8.4 Tests added

- `tests/text.test.ts` — grapheme counts (emoji, ZWJ family, combining marks), word counts.
- `tests/clipboard.test.ts` — modern API, rejection → `execCommand`, missing API, total failure,
  empty input, focus restoration, temp-node cleanup.
- `tests/copy-text.test.tsx` — 3 → 8 tests: emoji counts, exact whitespace/newline preservation,
  `Ctrl+Enter`, failure feedback (text retained, no false success), Arabic counts + `dir="rtl"`.

### 8.5 Verification

`typecheck` ✅ · `lint` ✅ · `build` ✅ · **200/200 tests** ✅ (29 files; Phase 2 hardening added the
reliability suites after this brief's original Copy Text snapshot).

### 8.6 Open questions for the reviewer

1. Is restoring focus inside the `execCommand` fallback safe on Android WebView (keyboard flicker)?
2. Is the inline `role="status"` plus the toast (`role="status"`) a double-announcement problem?
   The toast is the app-wide pattern; the inline message is contextual.
3. `Intl.Segmenter` fallback is code points, not full grapheme clusters — acceptable?
4. Label-style counts (“Characters: 12 · Words: 3”) vs plural-aware sentences — which is better here?
5. Anything missing before committing (e.g. a size cap, paste button, IME composition handling)?

---

## 9. Quality gates and test inventory

| Spec file | Tests | Focus |
| --- | --- | --- |
| `shell.test.tsx` | 13 | theme persistence, routing, sidebar collapse, drawer Escape, RTL toggle |
| `qa.test.tsx` | 14 routes × 2 + keyboard | one `h1`, named controls, EN + AR, modal focus trap/restore |
| `appData.test.ts` | 10 | reducer, defensive parsing, schema version |
| `marketplace-filter.test.ts` | 9 | pure filtering/sorting combinations |
| `builder-store.test.ts` | 8 | file tree ops, validation, draft → Skill |
| `reviews.test.ts` | 8 | merge, average, validation, helpful |
| `rank.test.ts` | 8 | XP thresholds and progress |
| `copy-text.test.tsx` | 8 | page behaviour (see §8) |
| `clipboard.test.ts` | 6 | clipboard fallback matrix |
| `i18n.test.ts` | 6 | translate/interpolate/fallback/locale detection/format |
| `overview.test.tsx` | 6 | Bento cards, library toggle, edit/delete + undo |
| `marketplace.test.tsx` | 6 | search/filters/sort/vault, empty states |
| `community.test.tsx` | 5 | creators, reviews, helpful, profiles |
| `workspace-import.test.ts` | 5 | export → import, corrupt/wrong-version rejection |
| `analytics-settings.test.tsx` | 4 | preferences, export/import, confirmed reset |
| `builder.test.tsx` | 4 | explorer/editor/preview, save/publish, import/export |
| `markdown.test.tsx` | 4 | safe rendering, XSS attempts |
| `library.test.tsx` | 3 | owned/saved/vault tabs and counts |
| `analytics.test.ts` | 3 | week bucketing, histogram |
| `button.test.tsx` | 3 | accessible button states |
| `home.test.tsx` | 3 | legacy marketing page (unrouted) |
| `tabs.test.tsx` | 2 | arrow keys LTR/RTL |
| `star-rating.test.tsx` | 2 | keyboard value changes |
| `text.test.ts` | 2 | grapheme/word counting |

Environment notes: jsdom has no `matchMedia` (stubbed), no real clipboard (user-event stub), no
visual rendering. Tests run with `maxWorkers: 2` and 60s timeouts because of phone-class hardware.

---

## 10. Documentation drift (important for a reviewer)

> **Resolved 2026-11-30 (Phase 2 hardening):** `ARCHITECTURE.md` now describes V5, and README /
> PROJECT_CONTEXT / final report / QA audit all report the current **200 tests in 29 files**.
> The historical findings below are kept for context.

The docs were written at different times and disagree with the code:

1. **`ARCHITECTURE.md` is stale.** It still describes the legacy Nova marketing app
   (`HomePage`/`PricingPage`/`DashboardPage`, `RootLayout`, `nova-lang`, lazy chunks, ~47 kB app
   chunk). The live app is the V5 shell described in §5. Treat §5 of this brief as authoritative.
2. **`PROJECT_CONTEXT.md` (Arabic) now records the current 200 tests / 29 files and Phase 2
   reliability hardening as the latest state.**
3. **`README.md` (modified, uncommitted) says 22 spec files.** Current: 24.
4. `docs/final-report.md` and `docs/qa-audit-results.md` now include Phase 2 reliability hardening and
   the 2026-12-01 WP-205 automated preview sweep; device-only items remain explicitly `NOT TESTED`.
5. The three legacy pages and their supporting components remain in the tree; they are **not
   routed** but still have tests.

None of this affects the running app; it matters if the reviewer treats the docs as ground truth.

---

## 11. Known limits and non-goals

1. No backend, auth, payments, cloud sync or public content; all state is `localStorage`.
2. Demo data: 24 skills, 6 creator profiles, 8 reviews, XP/reputation, badges. Labelled in the UI.
3. Builder “publish” is local only (`local-<id>`); no upload, no ZIP import, one folder level.
4. Reviews and helpful votes are local and invisible to anyone else.
5. Workspace export covers app data only; Builder drafts are exported separately from Builder.
6. `/notifications` and `/help` are placeholders, explicitly outside the eight phases.
7. No automated visual regression, no `axe-core`, no real screen-reader run, no headless browser
   (Termux constraint). Accessibility is structural + jsdom-tested.
8. SPA hosting needs rewrites to `index.html`; unknown paths return HTTP 200 with the in-app 404.
9. Contrast was computed from OKLCH tokens, not measured with DevTools on a device.
10. Ripple centres on the button (CSS-only), and pointer glow is fine-pointer only — performance
    decisions, not bugs.

---

## 12. Review checklist

**Correctness**

- [ ] Does the Copy Text flow handle every clipboard outcome (secure context, permission denial,
      missing API, empty/whitespace input, very large input)?
- [ ] Are the new grapheme counts correct for emoji, ZWJ sequences, combining marks and Arabic
      diacritics?
- [ ] Is the double-invoke guard sufficient, or should the button stay disabled until the promise
      settles?
- [ ] Does restoring focus in `legacyCopy` interact badly with selection restoration or IME?

**Architecture**

- [ ] Is `src/lib/text.ts` the right home, or should it live under the feature?
- [ ] Should counts be memoised for large pastes?
- [ ] Is the single-reducer store still appropriate as features grow?

**i18n / RTL**

- [ ] Are the label-style counts acceptable in Arabic, or should they use plural categories?
- [ ] Any bidi issues left with the shortcut hint or mixed-direction text (`dir="auto"`)?

**Accessibility**

- [ ] Inline `role="status"` + toast `role="status"`: double announcement?
- [ ] Is `aria-keyshortcuts="Control+Enter Meta+Enter"` the right declaration?
- [ ] Is the loading state communicated (`aria-busy`) without losing the accessible name?

**Testing**

- [ ] Are the new tests meaningful, or do they over-fit the implementation?
- [ ] Which gaps would you close first (timer reset, IME, large input, failure toast dismissal)?
- [ ] What belongs in Playwright/axe once CI is available?

**Release hygiene**

- [ ] Should Copy Text be one commit, or split into “feature”, “clipboard hardening”, “counts +
      tests”?
- [ ] Should `ARCHITECTURE.md` and the Arabic status docs be refreshed in the same PR?

---

## 13. How to run locally

```bash
cd ~/Projects/ProfessionalApp
npm install
npm run dev          # http://localhost:5173
npm run typecheck && npm run lint && npm test && npm run build
npm run preview      # production build on :4173
```

Node ≥ 20.19 is required (`package.json` engines). The project runs on Android/Termux; no Docker,
no sudo, no headless browser.

---

## 14. Current `git status` (verbatim)

```
 M README.md
 M src/app/Sidebar.tsx
 M src/app/navigation.ts
 M src/app/routes.tsx
 M src/lib/i18n/index.ts
 M src/lib/i18n/shell/ar.ts
 M src/lib/i18n/shell/en.ts
 M tests/qa.test.tsx
?? docs/chatgpt-review-brief.md
?? src/features/copytext/CopyTextPage.tsx
?? src/lib/clipboard.ts
?? src/lib/i18n/copy/ar.ts
?? src/lib/i18n/copy/en.ts
?? src/lib/text.ts
?? tests/clipboard.test.ts
?? tests/copy-text.test.tsx
?? tests/text.test.ts
```

The eight `M` entries are the Copy Text wiring (nav item, route, dictionaries, QA route list,
README) plus the sidebar “New” badge support. They predate this session and were left untouched;
the reviewable delta from this session is the `??` feature files listed in §8.3.

---

## 15. Glossary

| Term | Meaning |
| --- | --- |
| Skill | A Markdown-defined AI capability (catalogue item or locally built draft) |
| Vault | Favourite/bookmark collection, separate from the Library |
| Library | Saved skills + ownership/progress state |
| Rank | Bronze → Silver → Gold → Diamond, always derived from XP |
| Local publish | Builder “Save” creating a `local-<id>` skill visible in the marketplace |
| Placeholder | Route that honestly states it is not built (`/notifications`, `/help`) |
