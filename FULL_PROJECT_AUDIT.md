# FULL PROJECT AUDIT — SkillForge OS V5

**Audit date:** 2026-12-03  
**Audit type:** Original read-only audit, followed by an approved remediation pass on 2026-12-03 (dependency upgrade + documentation). No commit, push, or deployment was performed.
**Repository:** `/data/data/com.termux/files/home/Projects/ProfessionalApp`  
**Branch:** `feat/skillforge-os-v5`  
**HEAD:** `3f22096117695706a87146371d00b74ff78b9389`  
**HEAD subject:** `feat: complete SkillForge OS V5 Phase 2 reliability hardening`  
**Parent:** `f66862330d84d59761a0026d6009b33e967e83a9`  
**Environment:** Android Termux, Node `v24.17.0`, npm `11.17.0`, no browser, no screen reader, no live deployment credentials

---

## 2026-12-04 update (current state)

This audit is historical; see `docs/release-readiness-2026-12-04.md` for the latest evidence.

- Suite is now **205/205 tests in 30 files**; typecheck, lint, contrast and build pass.
- `npm audit` is **0 vulnerabilities** (Capacitor CLI's `tar` is pinned via `overrides` to `^8.1.2`).
- Security headers now include CSP (inline-script hash), HSTS, COOP, `X-Frame-Options: DENY`
  and `nosniff` in both `public/_headers` and `vercel.json`.
- A **Capacitor 8.6.3** Android project exists; `app-debug.apk` is v2-signed, zipaligned and
  verified (`com.skillforge.os`, minSdk 24, target 36).
- A Git remote exists (`origin`), but its `main` history is unrelated; nothing was pushed.
- The device-only QA items (TalkBack, 360 px visual pass, system motion, real clipboard) and the
  final Install tap remain open.

---

## Executive verdict

SkillForge OS V5 is a **functionally complete, well-tested local-first web application**. The production build, lint, contrast audit, route sweep, and all 200 tests pass. The codebase has strong defensive persistence, strict import validation, safe Markdown rendering, and solid structural accessibility.

It is **not yet a verified public launch**:

- Real-device QA (MP-205) remains `NOT TESTED`.
- No live deployment exists; there is no Git remote, Cloudflare/Vercel credentials, or Wrangler installation.
- Deployment configuration is prepared but **uncommitted**.
- ~~The development dependency tree has **3 critical and 8 moderate** npm advisories~~ **Resolved 2026-12-03** — the full audit is now **0 vulnerabilities** (production remains **0**); see the remediation section below.
- Security headers lack CSP, frame protection, and HSTS.
- Several documentation and branding inconsistencies remain.

**No failed tests were found.** The blockers are deployment operations, unverified real-device behavior, and hardening/polish gaps — not broken core functionality.

---

## Post-audit remediation — 2026-12-03

This section records work completed after the original audit. It supersedes the dependency findings
and the "unverified" status of the automated QA pre-flight; it does **not** supersede the device-only
blockers.

### R-1. Dependency vulnerabilities — RESOLVED

| Package | Before | After | Reason |
|---|---|---|---|
| `vitest` | 3.2.7 | **4.1.12** | Fixes Vitest path traversal / arbitrary file read and manual-mock code injection; Vitest 4 no longer depends on `tinypool` |
| `typescript-eslint` | 8.72.2 | **8.74.0** | Pulls `@typescript-eslint/typescript-estree` 8.74.0 with `minimatch ^11.0.1` |
| `cross-spawn` (transitive, ESLint) | 7.0.6 | **7.1.2** | Fixes Windows batch-file command injection |
| `minimatch` (transitive, typescript-eslint) | 10.2.6 | **11.0.10** | Fixes globparts DoS and `escape()` mismatch |
| `tinypool` (transitive) | 1.1.1 | **removed** | No longer in the tree |

Result:

```text
npm audit                 exit 0  0 vulnerabilities
npm audit --omit=dev      exit 0  0 vulnerabilities
```

No runtime dependency changed. Vite stays on 7.3.8; no application source code was changed for this
fix. `package.json` and `package-lock.json` were updated.

### R-2. Full verification after the upgrade — PASS

| Check | Result |
|---|---|
| `npm run verify` (single gate) | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 |
| `npm test` | **200/200** in 29 files, **115.90 s** in the final gate (130.49 s standalone; was 179.11 s) |
| `npm run audit:contrast` | **0 failures** |
| `npm run build` | exit 0, 2,219 modules, 10.58 s |
| Production preview sweep | **15/15 routes HTTP 200**, `sweep-failures:0` |
| Asset sweep | JS, CSS, manifest, favicon, OG, robots, `_redirects`, `_headers` all 200 |
| `npm audit` | **0 vulnerabilities** |
| `npm audit --omit=dev` | **0 vulnerabilities** |

Build output is unchanged: CSS 76.01 kB (13.07 gzip), React chunk 314.91 kB (100.23 gzip), app chunk
360.79 kB (94.14 gzip), `dist/` 775 KB.

### R-3. Android QA pre-flight — automated portion PASS, device portion still open

`docs/device-qa-execution-2026-12-03.md` records the result. Summary:

- **RTL:** no physical `ml/mr/pl/pr/left/right` layout utilities; logical `ms/me/ps/pe/start/end`
  used; directional icons mirror; Tabs and StarRating arrow keys are RTL-aware. **PASS (code + tests).**
- **Reduced motion:** OS media query and in-app override both implemented, including ripple and
  transforms. **PASS (code); OS-level not tested.**
- **Keyboard/focus:** skip link, modal focus trap + Escape + restore, drawer trap + `inert`, Tabs and
  StarRating keyboard support. **PASS (code + tests).**
- **TalkBack structure:** sidebar/drawer names, icon-button names (asserted for every route by
  `tests/qa.test.tsx`), toast `aria-live`, chart summary labels. **PASS (structure); announcements not heard.**
- **Touch:** all sampled controls meet the WCAG 2.2 AA 24 px minimum; several are 28–36 px, below
  the 44 px comfort guideline. **PASS (AA); comfort not tested.**
- **360 px layout:** no page-level fixed width found; the 352 px activity table scrolls inside its
  card. **PARTIAL; visual clipping not tested.**
- **On-screen contrast, real clipboard, real reload, TalkBack, OS reduced motion:** **NOT TESTED.**

The environment has no browser binary, ADB, Termux:API, or screen reader, so these cannot be
executed by the agent. MP-205 remains open.

### R-4. Cloudflare Pages runbook — PREPARED

`docs/cloudflare-pages-deployment.md` documents the free-plan deployment path (Git integration and
Wrangler direct upload), build settings, `NODE_VERSION=22`, optional public env vars, post-deploy
route/asset/header verification, rollback, and known gaps. No credentials are stored and no paid
service is required. `npx wrangler --version` was attempted in this Termux environment and exited 1
without output, so the dashboard/Git-integration path is the recommended route; direct upload should
be verified from a supported desktop/CI environment.

### R-5. Remaining blockers (unchanged)

1. **No deployment performed** — no Git remote, no Cloudflare credentials, no Wrangler install, no
   live URL. Nothing has been committed or pushed.
2. **MP-205 device QA** — the physical checks in R-3 are still required.
3. **Security headers** — still no CSP, `frame-ancestors`/`X-Frame-Options`, or HSTS.
4. **Cross-tab sync and schema migrations** — still absent.
5. **Metric coherence** — XP/reputation remain static and `RankCard` still uses demo
   `publishedSkills`.
6. **No real-browser/E2E/axe automation**, PWA offline support, sitemap, or absolute PNG OG image.
7. **Documentation/branding drift** — 13 vs 14 routes, stale bundle figures, inaccurate chart
   data-table claim, Nova leftovers in public SVGs.

### R-6. Files changed or added in this remediation

| File | Change |
|---|---|
| `package.json` | `vitest` → `^4.1.12`, `typescript-eslint` → `^8.74.0` |
| `package-lock.json` | Regenerated by `npm install` + `npm audit fix` |
| `FULL_PROJECT_AUDIT.md` | This remediation update |
| `docs/cloudflare-pages-deployment.md` | New deployment runbook |
| `docs/device-qa-execution-2026-12-03.md` | New QA execution record |

Pre-existing uncommitted work from before this remediation remains: `src/lib/env.ts`,
`public/_headers`, `public/_redirects`, `vercel.json`, `wrangler.toml`.

---

## Audit scope and method

Inspected:

- Git state, commit, working tree, remotes, tracked/untracked files.
- Architecture, routes, navigation, providers, shell, stores, features, hooks, utilities, types, i18n, styles, public assets, deployment configs.
- Tests, test setup, test utilities, and test results.
- `package.json`, `package-lock.json`, installed dependency tree, npm audit.
- Documentation claims in `README.md`, `ARCHITECTURE.md`, `PROJECT_CONTEXT.md`, `DEVELOPMENT_PLAN.md`, and `docs/`.

Executed:

- `npm test`
- `npm run lint`
- `npm run audit:contrast`
- `npm run build`
- `npm run preview` plus a 15-route/asset HTTP sweep
- `npm audit` and `npm audit --omit=dev`
- Static searches for secrets, unsafe HTML, dead code, storage access, PWA/service worker, code splitting, and test skips

Not executed:

- `npm ci` (would rewrite `node_modules`)
- `npm run verify` as one command (all constituent stages were run separately)
- Real browser rendering, Lighthouse, Playwright, axe-core, TalkBack, real touch, real Android clipboard
- Cloudflare/Vercel deployment
- Git commit or push

---

## 1. What is fully completed and verified

| Area | Verified evidence | Status |
|---|---|---|
| Production build | `npm run build` exit 0; 2,219 modules; `dist/` generated | **PASS** |
| TypeScript | `tsc -b` runs as part of build; exit 0 | **PASS** |
| Lint | `npm run lint` exit 0 | **PASS** |
| Unit/integration tests | 200/200 tests in 29 files, 179.11 s | **PASS** |
| Contrast audit | `npm run audit:contrast` → 0 failures (computed WCAG values) | **PASS** |
| Production route sweep | 15/15 paths returned HTTP 200 from `vite preview` | **PASS** |
| Asset delivery | Built JS, CSS, manifest, favicon, OG image, robots, `_redirects`, `_headers` all HTTP 200 | **PASS** |
| Route table | 12 user-facing route entries + `/dashboard` redirect + `*` 404 | **PASS** |
| EN/AR route QA | 14 URL cases × EN and AR in `tests/qa.test.tsx` | **PASS** |
| Local persistence | `AppData` and Builder workspace persist through reload/remount | **PASS** |
| Storage recovery | Corrupt/version payloads preserved; save failures surfaced; retry supported | **PASS** |
| Import validation | Strict JSON shape, size, limits, duplicate and reference checks; atomic replace | **PASS** |
| Backups | Timestamped snapshots, retention of 3, restore, delete, delete-all confirmation | **PASS** |
| Safe Markdown | Token-tree renderer; no `dangerouslySetInnerHTML`; link allowlist; external `rel` | **PASS** |
| Clipboard | Modern Clipboard API + `execCommand` fallback; focus/selection restoration | **PASS** |
| Theming/motion | Light/dark/system, reduced-motion support, pre-paint theme script | **PASS** |
| Structural accessibility | Skip link, focus trap/restore, named controls, roles, one `h1` per route | **PASS (structural)** |
| Deployment config prepared | `vercel.json`, `wrangler.toml`, `_redirects`, `_headers` present | **PREPARED, UNCOMMITTED** |
| Production dependency audit | `npm audit --omit=dev` → 0 vulnerabilities | **PASS** |
| Secret scan | No `.env`, private key, or credential file tracked; no secret-like values found | **PASS** |

### Verified features

- **Overview:** greeting, rank card, leaderboard, library card, featured skills, save/favorite, edit/delete/restore, recent activity.
- **Marketplace:** search, category/rating/tab filters, sorting, skill detail modal, save/favorite, export.
- **My Skills:** saved/favorite library, local skills, empty states.
- **Builder:** skill/file explorer, metadata editor, Markdown editor/preview, create/rename/duplicate/delete, publish locally, JSON import/export, Markdown export, backup restore/delete, recovery banner.
- **Community/Profile:** demo creators, leaderboard, reviews, helpful votes, local achievements, profile pages, missing-profile 404.
- **Analytics:** local review/category/rating metrics, weekly activity, rating histogram, recent activity.
- **Copy Text:** paste/type, character/word counts, copy, status feedback, keyboard shortcut.
- **Settings:** theme, language, motion, app-data export/import, reset, backup restore/delete.
- **Placeholders:** `/notifications` and `/help` are honest `Roadmap · Planned` pages with no fake controls.

---

## 2. Implemented but unverified

These exist in code but lack real-environment evidence:

| Item | Why unverified |
|---|---|
| 360 px visual layout | jsdom has no layout engine; no browser/device |
| Visual RTL mirroring | `dir="rtl"` is tested; rendered mirroring is not |
| Real touch accuracy | No physical device; static target audit only |
| TalkBack announcements | No Android screen reader |
| Real Android clipboard | Clipboard tests use mocks/fallbacks |
| On-screen contrast | Computed contrast passes; physical panel/anti-aliasing not observed |
| OS-level reduced motion | CSS/state tested; Android “Remove animations” not observed |
| Cloudflare Pages runtime | Config files exist; no deployment, no Cloudflare execution |
| Vercel runtime | Config exists; not deployed and not the chosen target |
| PWA install/offline | Manifest exists; no service worker/offline test |
| Live SEO/canonical/OG | Runtime-origin fallback added; no deployed URL to verify |
| Real-browser compatibility | No Chrome/Safari/Firefox execution |
| Mobile performance | Bundle measured; no Lighthouse/field data |
| Real localStorage quota failure | Recovery paths are tested with mocks, not real quota pressure |
| Arabic typography/line-breaking | Route/RTL tests pass; visual Arabic rendering not observed |
| Full `npm ci` reproducibility | Lockfile exists; clean install not run to preserve environment |

---

## 3. What remains incomplete

### Release verification

1. **MP-205 real-device QA** — all seven device-only checks remain `NOT TESTED`.
2. **No live deployment** — no Cloudflare/Vercel URL, no credentials, no remote.

### Data and portability

3. **No unified archive** — `AppData` and `BuilderWorkspace` export separately.
4. **JSON-only import** — no ZIP/folder import.
5. **No cross-tab sync** for `AppData` or Builder drafts.
6. **No schema migration path** — version mismatch is rejected and preserved, not migrated.
7. **XP and reputation are static demo values** — no reducer action updates them.
8. **`RankCard` uses demo `publishedSkills`** while Profile/Analytics use live authored counts.
9. **Local reviews, votes, achievements, and social data are local-only.**

### Platform

10. **No service worker/offline caching** despite a manifest.
11. **Manifest is static** (`lang: en`, `dir: ltr`) and only supplies one SVG icon.
12. **No sitemap**, placeholder sitemap comment in `robots.txt`.
13. **Soft 404** — SPA hosts return HTTP 200 for unknown paths; the client renders 404.
14. **Social preview risk** — `og:image` is a relative SVG and there is no `twitter:image`.

### Security/quality

15. **No CSP**, `frame-ancestors`/`X-Frame-Options`, or HSTS in deployment headers.
16. **No E2E, axe-core, visual regression, or real screen-reader automation.**
17. **No error monitoring or product analytics** (`VITE_ENABLE_ANALYTICS` is unused).
18. **Legacy Nova code remains unrouted.**
19. **Documentation/branding drift** remains.

### Product scope (intentional)

20. No backend, auth, payments, cloud sync, public reviews, real notifications, or real help center.

---

## 4. Issues by priority

### Critical

| ID | Issue | Evidence | Impact | Recommendation |
|---|---|---|---|---|
| C-01 | **MP-205 device QA is unexecuted** | `docs/device-qa-checklist.md` marks all device-only items `NOT TESTED` | Cannot claim mobile/RTL/TalkBack readiness | Run the checklist on a real Android device; record PASS/FAIL with device/OS/browser |
| C-02 | **No live deployment and no deployment credentials** | No Git remote; `CLOUDFLARE_API_TOKEN` unset; `wrangler` absent; no `.vercel` | Cannot produce or verify a public URL | Authenticate to Cloudflare, deploy a preview, verify routes/assets/headers, then promote |
| C-03 | ~~**Critical dev-dependency advisories**~~ **RESOLVED 2026-12-03** | Was: `npm audit` 3 critical + 8 moderate; now: **0** | Dev/CI supply-chain risk (Vitest path traversal, Tinypool RCE, `cross-spawn` Windows command injection) | Fixed: Vitest 4.1.12, typescript-eslint 8.74.0, cross-spawn 7.1.2, minimatch 11.0.10; 200/200 tests still pass |

**No production-runtime critical vulnerability was found.** C-03 was critical by npm severity but scoped to development/CI dependencies; it is now resolved.

### High

| ID | Issue | Evidence | Impact | Recommendation |
|---|---|---|---|---|
| H-01 | **Cross-tab overwrite risk** | `useLocalStorage` listens to `storage`; `AppDataProvider` and `useBuilderWorkspace` do not | Two tabs can overwrite each other’s workspace data | Add `storage`/`BroadcastChannel` sync with last-write/conflict handling |
| H-02 | **No CSP, frame protection, or HSTS** | `_headers`/`vercel.json` contain only nosniff, referrer, permissions policy | XSS impact is less contained; clickjacking/transport hardening missing | Add CSP (hash the inline pre-paint script), `frame-ancestors 'none'`, HSTS at the edge |
| H-03 | **XP/reputation and published counts are inconsistent** | Reducer never updates `profile`; `RankCard` uses demo `publishedSkills`; Profile/Analytics use live authored counts | Misleading progress and metrics | Derive XP/reputation from actions or explicitly freeze/label demo values; use live counts everywhere |
| H-04 | **No schema migration path** | `SCHEMA_VERSION = 1`; mismatch → defaults + recovery copy | Future schema upgrades risk user data | Add versioned migrations and migration tests |
| H-05 | **No real-browser/E2E/a11y automation** | Vitest + jsdom only; no Playwright/axe | Regressions in layout, focus, and rendering can ship undetected | Add Playwright smoke + axe-core on all routes in EN/AR |
| H-06 | **Dev dependency chain is outdated** | `vitest@3.2.7`, `typescript-eslint@8.72.2`; fixes include major upgrades | Audit debt and future upgrade risk | Plan a controlled test-tooling upgrade |

### Medium

| ID | Issue | Evidence | Impact | Recommendation |
|---|---|---|---|---|
| M-01 | **Builder autosaves synchronously on every change** | `useBuilderWorkspace` effect calls `saveBuilderWorkspace`; full workspace is `JSON.stringify`ed | Possible jank with large `SKILL.md` files | Debounce/idle-save; keep immediate save on blur/export/publish |
| M-02 | **No route-level code splitting** | No `React.lazy`/dynamic imports; one app chunk | Initial JS is ~194 KB gzip (app 94.14 + React 100.23) plus 13.07 KB CSS | Lazy-load heavy routes (Builder/Community/Analytics); set a bundle budget |
| M-03 | **PWA is manifest-only** | No service worker; no offline cache; one SVG icon; static `lang`/`dir` | No offline reload or reliable installability | Add a service worker, PNG/maskable icons, dynamic manifest metadata |
| M-04 | **SEO/social gaps** | Soft 404 (HTTP 200); relative SVG `og:image`; no `twitter:image`; no sitemap | Weaker indexing and social cards | Use host-level 404/rewrite strategy; absolute PNG OG image; sitemap |
| M-05 | **Documentation drift** | Docs cite 13 routes vs 14 QA cases; `ARCHITECTURE.md` says ~354 KB vs 360.79 KB; claims a hidden chart data table that does not exist; `PROJECT_CONTEXT.md` says Phase 2 is uncommitted | Erodes audit trust | Correct counts, bundle figures, accessibility claims, and Git status |
| M-06 | **Legacy Nova code remains** | Unrouted `HomePage`, `PricingPage`, `DashboardPage`, `RootLayout`, `components/sections`, `components/dashboard`, `services/dashboard`, `services/http`, `hooks/useDashboard`; `tests/home.test.tsx` keeps `HomePage` alive | Maintenance noise and misleading test coverage | Remove or archive; migrate any still-useful tests |
| M-07 | **Unused config/services** | `appEnv.analyticsEnabled`, `appEnv.isDev` unused; `services/http.ts` unused; `VITE_API_URL` only in a comment | Confusing extension points | Remove or document with a concrete future use |
| M-08 | **No error monitoring** | Only `ErrorBoundary` console logging | Production failures are invisible | Add privacy-safe error reporting if the product remains public |
| M-09 | **Chart accessibility claim is inaccurate** | Charts use `role="img"` + labels; no data table; bar labels are inside a `role="img"` container | Screen-reader users get a summary, not the data | Add a real visually hidden table or correct the claim and labels |

### Low

| ID | Issue | Evidence | Impact | Recommendation |
|---|---|---|---|---|
| L-01 | **Nova branding leftovers** | `favicon.svg` has `aria-label="Nova logo"`; `og-cover.svg` renders “Nova” | Brand inconsistency and incorrect accessible name | Replace with SkillForge branding |
| L-02 | **Deployment config is uncommitted and duplicated** | `vercel.json`, `wrangler.toml`, `_redirects`, `_headers` untracked; both Vercel and Cloudflare configs exist | Git-based deploy cannot include them until committed; duplicate configs confuse ownership | Commit the chosen target’s config after approval; remove the unused one or document it |
| L-03 | **`wrangler.toml` is not machine-validated** | No TOML parser or Wrangler binary installed | A typo could surface only at deploy time | Validate with Wrangler or a TOML parser before first deploy |
| L-04 | **Manifest icon/touch icon limitations** | Only SVG `purpose: any`; `apple-touch-icon` is SVG | Some install/iOS flows may not use the icon | Add 192/512 PNG and maskable assets |
| L-05 | **`NotFoundPage` canonical is always `/404`** | `useSEO({ path: '/404' })` | Unknown URLs canonicalize to a generic 404 path | Omit canonical on 404 or use the requested path |
| L-06 | **Markdown frontmatter is not escaped** | `buildSkillMarkdown` interpolates name/slug/tags directly | Newlines in user text could inject frontmatter fields into exported files | Escape or validate YAML scalar values |
| L-07 | **`isDemo: true` is set for locally published skills** | `builderSkillToSkill` sets `isDemo: true` | Semantically wrong if the flag is later surfaced | Set `isDemo: false` for user-published local skills or rename the flag |
| L-08 | **Test suite is slow on phone-class hardware** | 179.11 s, `maxWorkers: 2`, 60 s timeouts | CI/developer feedback cost | Keep for reliability; consider a faster subset for pre-commit |
| L-09 | **Clean install not verified** | `npm ci` not run | Lockfile reproducibility unproven in this environment | Run `npm ci && npm run verify` in CI |
| L-10 | **`PROJECT_CONTEXT.md` is stale** | Says Phase 2 tree is “not committed yet” | Misleads maintainers | Update status and current HEAD |

---

## 5. Failed tests and their causes

**Failed tests: none.**

```text
Test Files  29 passed (29)
Tests       200 passed (200)
Duration    179.11 s
```

- **Skipped/todo tests:** none found (`it.skip`, `describe.skip`, `test.skip`, `it.todo`, `.only` absent).
- **Lint:** exit 0.
- **Contrast:** 0 failures.
- **Build:** exit 0.
- **Production preview:** 15/15 paths and all tested assets returned 200; `sweep-failures:0`.

### Non-test failure — RESOLVED 2026-12-03

At original audit time, `npm audit` exited **1** with 3 critical and 8 moderate advisories, all in the
development dependency graph (`npm audit --omit=dev` was already clean).

After the remediation described above, both commands exit **0** with **0 vulnerabilities**. The
previously reported advisories were:

- `vitest` — path traversal / arbitrary file read (`GHSA-82fw-gwwq-j7x9`)
- `tinypool` — prototype-pollution gadget leading to RCE (`GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`)
- `cross-spawn` — command injection on Windows (`GHSA-ghv9-86vm-4v8m`)

This was never a test failure; it is now also no longer an audit-gate failure.

---

## 6. Deployment blockers

### Hard blockers

| ID | Blocker | Evidence | Resolution |
|---|---|---|---|
| B-01 | No Cloudflare/Vercel credentials | `CLOUDFLARE_API_TOKEN` unset; no Vercel token; no auth file | Authenticate via Wrangler or dashboard |
| B-02 | No Git remote | `git remote -v` is empty | Add a remote and push only with approval, or use direct upload |
| B-03 | Deployment config is untracked | `M src/lib/env.ts`; `?? public/_headers`, `?? public/_redirects`, `?? vercel.json`, `?? wrangler.toml` | Commit the chosen config after approval |
| B-04 | Cloudflare Node version not configured | `engines.node >=20.19.0`; Cloudflare needs an explicit version | Set `NODE_VERSION=22` in Pages environment variables |
| B-05 | Cloudflare runtime config not executed | No Wrangler; no live deploy; TOML not machine-validated | Deploy a preview and verify `_redirects`/`_headers`/routes |
| B-06 | MP-205 device QA incomplete | All device-only checklist items `NOT TESTED` | Run the real-device checklist before declaring launch |
| B-07 | No live URL | No deployment performed | Do not claim launch success until a verified URL exists |

### Not blockers

- Production build and `dist/` output.
- SPA fallback configuration (`_redirects`, Vercel rewrites).
- Environment variables (only public `VITE_*` values; no secrets).
- Production dependency security (`npm audit --omit=dev` clean).
- Local-first feature completeness.

---

## 7. Prioritized roadmap for the next development phase

### P0 — Launch (blocking)

1. **Commit and freeze deployment configuration (approval required).**
   - Choose Cloudflare Pages as the target.
   - Commit `public/_redirects`, `public/_headers`, `wrangler.toml`, and the `src/lib/env.ts` origin fallback.
   - Decide whether to keep or remove `vercel.json`.
   - Acceptance: clean tree; one deployment target; `npm run verify` green.

2. **Deploy a Cloudflare Pages preview.**
   - Set `NODE_VERSION=22`; build `npm run build`; output `dist`.
   - Deploy via Wrangler or dashboard; record the preview URL.
   - Verify all 15 routes, built assets, `_redirects`, `_headers`, and cache/security headers.
   - Acceptance: verified live preview URL; all routes 200; assets 200; no console-blocking errors.

3. **Close MP-205 on a real Android device.**
   - Run `docs/device-qa-checklist.md`: 360 px, visual RTL, touch, TalkBack, real clipboard, on-screen contrast, OS reduced motion.
   - Fix defects; re-run `npm run verify`.
   - Acceptance: every item PASS or explicitly filed with evidence; no `NOT TESTED` items presented as passed.

4. **Promote to production only after P0.1–P0.3.**
   - Acceptance: production URL verified with the same route/asset/header sweep; rollback path documented.

### P1 — Security and data integrity

5. **Clear the development dependency advisories.**
   - Upgrade Vitest to a fixed major, update `typescript-eslint`, patch `cross-spawn`.
   - Acceptance: `npm audit` clean or documented exceptions; 200/200 tests still pass.

6. **Harden HTTP headers.**
   - Add CSP (hash the inline pre-paint script), `frame-ancestors 'none'`, HSTS at the edge, and keep existing nosniff/referrer/permissions headers.
   - Acceptance: headers verified on the live URL; app still loads with no CSP violations.

7. **Add cross-tab synchronization and migrations.**
   - Sync `AppData` and Builder via `storage`/`BroadcastChannel`; add schema migration tests.
   - Acceptance: two-tab test passes; v1→v2 migration preserves data.

8. **Make metrics coherent.**
   - Derive XP/reputation from actions or explicitly freeze/label them; use live published counts in `RankCard`.
   - Acceptance: UI metrics match underlying data; tests cover the chosen behavior.

9. **Debounce Builder autosave.**
   - Save on idle/blur/publish/export while keeping crash recovery.
   - Acceptance: typing in a large file remains responsive; data still persists.

### P1 — Verification depth

10. **Add Playwright, axe-core, and visual smoke tests.**
    - Cover all routes in EN/AR, mobile viewport, RTL, modal focus, and key flows.
    - Acceptance: CI runs browser + axe checks; no serious violations.

11. **Add real chart data tables or correct the accessibility claim.**
    - Acceptance: screen-reader users can access chart values; docs match implementation.

### P2 — Launch polish

12. **PWA completion:** service worker, offline shell, PNG/maskable icons, dynamic manifest `lang`/`dir`.
13. **SEO:** sitemap, absolute PNG OG image, `twitter:image`, deliberate soft-404 strategy.
14. **Branding/docs:** replace Nova text in public assets; update route counts, bundle sizes, Git status, and chart claims.
15. **Dead code:** remove unrouted Nova pages/components/services/hooks and the tests that keep them alive.
16. **Performance:** route-level code splitting, Lighthouse mobile budget, bundle-size gate.

### P3 — Product expansion (explicit decision required)

17. Backend/auth/cloud sync/public reviews/real notifications — only behind the existing `services/` seam, without breaking the local-first mode.

---

## Appendix A — Technical assessment by domain

### A1. Architecture

- Client-rendered React 19 SPA with React Router 7, Vite 7, TypeScript 5.9, Tailwind 4.
- Provider stack: Theme → Motion → I18n → AppData → Toast → ErrorBoundary → Router → AppShell.
- Local-first: no backend, auth, payments, or cloud sync.
- Two persisted stores: `AppData` (`skillforge:v5:app-data`) and Builder workspace (`skillforge:v5:builder:workspace`), each with schema version, recovery key, and timestamped backups.
- Routes: 12 user-facing entries + `/dashboard` redirect + `*` 404.
- Clear separation of `app/`, `features/`, `components/`, `lib/`, `store/`, `data/`, `types/`.
- Legacy Nova marketing/dashboard modules remain but are unrouted.

### A2. Source and features

- Features are cohesive and typed; no empty click handlers, `href="#"`, `alert/confirm/prompt`, or debug logging in feature code.
- Safe Markdown parser avoids raw HTML and restricts link schemes.
- Clipboard has a legacy fallback for Android WebViews.
- Import/export and backup flows validate before writing and offer undo.
- Error boundary exists; storage failures are surfaced through banners.
- Dead/unrouted code is the main source-level debt.

### A3. Database / persistence

- **No database.** `localStorage` is the only persistence layer.
- `AppData` schema version `1`; Builder schema version `1`.
- Limits: 5 MB import, 50 local skills, 200,000 chars per skill content, 2,000 chars per text field, 20 tags, 20 requirements, 200-char IDs, 100 local reviews, 3 backups.
- Builder limits: 5 MB import, 50 skills, 20 files per skill, 200,000 chars per file.
- Corrupt/version payloads are preserved under recovery keys instead of silently overwritten.
- No migration pipeline; no cross-tab synchronization.
- Quota/private-mode failures return `false` and surface save status.

### A4. Security

**Strengths**

- No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `document.write`.
- Markdown link allowlist rejects `javascript:`, `data:`, and protocol-relative URLs.
- External links use `noreferrer noopener`.
- Strict import validation with size/shape/limit/duplicate/reference checks.
- No secrets or `.env` files tracked.
- Production dependency audit clean.
- `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` configured.

**Gaps**

- No CSP; the inline pre-paint script requires a hash/nonce strategy.
- No `frame-ancestors`/`X-Frame-Options` or HSTS in the static configs.
- Local data is not encrypted (acceptable for a local-first, non-secret workspace, but worth stating).
- No error monitoring; no server-side controls because there is no server.

### A5. Performance

**Measured**

- `dist/index.html`: 3.23 KB (1.19 KB gzip)
- CSS: 76.01 KB (13.07 KB gzip)
- React chunk: 314.91 KB (100.23 KB gzip)
- App chunk: 360.79 KB (94.14 KB gzip)
- Total JS gzip: ~194.37 KB
- `dist/` total: 775 KB
- No source maps.

**Strengths**

- No external fonts or images; system font stack.
- Asset fingerprints + long-lived cache headers.
- Pointer glow disabled on coarse pointers.
- Reduced-motion support.
- Small dependency footprint (4 runtime dependencies).

**Gaps**

- No route-level code splitting; all features load on first visit.
- Builder autosave serializes the full workspace on every change.
- No Lighthouse/field performance evidence.
- No service worker/offline caching.

### A6. Dependencies

- Runtime: `react@19.3.1`, `react-dom@19.3.1`, `react-router-dom@7.18.5`, `lucide-react@1.73.0`.
- Dev: Vite 7.3.8, TypeScript 5.9.3, **Vitest 4.1.12** (upgraded from 3.2.7), **typescript-eslint 8.74.0**, Testing Library, ESLint 9.39.5, Tailwind 4.3.5, jsdom 27.4.0.
- 11 production dependency packages; 404 audited packages after the upgrade (dev/optional/peer included).
- Lockfile present (`package-lock.json`); `npm ci` not run in this audit.
- Full audit: **0 vulnerabilities** (was 3 critical + 8 moderate before the 2026-12-03 upgrade).
- Production-only audit: 0 vulnerabilities.

### A7. Deployment readiness

- Build command: `npm run build`; output: `dist`.
- SPA fallback: Cloudflare `_redirects` and Vercel rewrites.
- Cache/security headers: `_headers` and `vercel.json`.
- `wrangler.toml` points to `dist`.
- Environment: `VITE_APP_NAME`, optional `VITE_APP_URL`, optional `VITE_ENABLE_ANALYTICS`; no secrets.
- Canonical URL falls back to the runtime origin when `VITE_APP_URL` is absent.
- No live deployment; no credentials; no remote; configs uncommitted.

---

## Appendix B — Route inventory

| Path | Screen | Status |
|---|---|---|
| `/` | Overview | Implemented |
| `/marketplace` | Marketplace | Implemented |
| `/my-skills` | My Skills | Implemented |
| `/builder` | Builder | Implemented |
| `/community` | Community | Implemented |
| `/community/:profileId` | Creator profile | Implemented |
| `/profile` | Own profile | Implemented |
| `/analytics` | Analytics | Implemented |
| `/copy` | Copy Text | Implemented |
| `/settings` | Settings | Implemented |
| `/notifications` | Placeholder | Intentional |
| `/help` | Placeholder | Intentional |
| `/dashboard` | Redirect to `/` | Implemented |
| `*` | In-app 404 | Implemented |

QA coverage: 14 URL cases in English and Arabic, including a valid profile, a missing profile, the 404 route, and both placeholders.

---

## Appendix C — Test inventory

| Test file | Tests |
|---|---:|
| `qa.test.tsx` | 31 |
| `shell.test.tsx` | 13 |
| `appData.test.ts` | 12 |
| `import-hardening.test.ts` | 11 |
| `builder.test.tsx` | 10 |
| `marketplace-filter.test.ts` | 9 |
| `storage-recovery.test.tsx` | 8 |
| `reviews.test.ts` | 8 |
| `rank.test.ts` | 8 |
| `copy-text.test.tsx` | 8 |
| `builder-store.test.ts` | 8 |
| `overview.test.tsx` | 6 |
| `marketplace.test.tsx` | 6 |
| `i18n.test.ts` | 6 |
| `clipboard.test.ts` | 6 |
| `analytics-settings.test.tsx` | 6 |
| `workspace-import.test.ts` | 5 |
| `community.test.tsx` | 5 |
| `backup.test.ts` | 5 |
| `markdown.test.tsx` | 4 |
| `backup-restore.test.tsx` | 4 |
| `library.test.tsx` | 3 |
| `home.test.tsx` | 3 |
| `date.test.ts` | 3 |
| `button.test.tsx` | 3 |
| `analytics.test.ts` | 3 |
| `text.test.ts` | 2 |
| `tabs.test.tsx` | 2 |
| `star-rating.test.tsx` | 2 |
| **Total** | **200** |

---

## Appendix D — Verification evidence

```text
git diff --check                     exit 0
npm run lint                         exit 0
npm run audit:contrast               exit 0; FAILURES: 0
npm run build                        exit 0; 2219 modules; 17.27 s
npm test                             exit 0; 200/200 tests; 29 files; 179.11 s
npm audit                            exit 1; 3 critical + 8 moderate (dev-only)
npm audit --omit=dev                 exit 0; 0 vulnerabilities
vite preview route sweep             15/15 paths HTTP 200; sweep-failures:0
vite preview asset sweep             JS/CSS/manifest/favicon/OG/robots/_redirects/_headers HTTP 200
```

Post-remediation re-run (2026-12-03, after Vitest 4.1.12 / typescript-eslint 8.74.0 / cross-spawn 7.1.2):

```text
npm run verify                       exit 0; 200/200 tests; 115.90 s (typecheck+lint+test+contrast+build)
npm run typecheck                    exit 0
npm run lint                         exit 0
npm run audit:contrast               exit 0; FAILURES: 0
npm run build                        exit 0; 2219 modules; 10.77 s
npm test                             exit 0; 200/200 tests; 29 files; 130.49 s (standalone)
npm audit                            exit 0; 0 vulnerabilities
npm audit --omit=dev                 exit 0; 0 vulnerabilities
vite preview route sweep             15/15 paths HTTP 200; sweep-failures:0
vite preview asset sweep             JS/CSS/manifest/favicon/OG/robots/_redirects/_headers HTTP 200
```

Build output:

```text
dist/index.html                 3.23 kB │ gzip:   1.19 kB
dist/assets/index-*.css        76.01 kB │ gzip:  13.07 kB
dist/assets/react-*.js        314.91 kB │ gzip: 100.23 kB
dist/assets/index-*.js        360.79 kB │ gzip:  94.14 kB
dist total: 775K
```

---

## Appendix E — Current Git and deployment state

```text
HEAD:        3f22096117695706a87146371d00b74ff78b9389
Subject:     feat: complete SkillForge OS V5 Phase 2 reliability hardening
Parent:      f66862330d84d59761a0026d6009b33e967e83a9
Branch:      feat/skillforge-os-v5
Remotes:     none
Working tree before this report:
  M  src/lib/env.ts
  ?? public/_headers
  ?? public/_redirects
  ?? vercel.json
  ?? wrangler.toml
Cloudflare:  no token, no account ID, no Wrangler, no live URL
Vercel:      no token, no CLI auth, no live URL
```

The original read-only audit created only `FULL_PROJECT_AUDIT.md`. The subsequent remediation pass
changed `package.json` and `package-lock.json` and added `docs/cloudflare-pages-deployment.md` and
`docs/device-qa-execution-2026-12-03.md`; it updated this report. No source code, commit, push, or
deployment change was made.

---

## Appendix F — Audit limitations

- No real browser, so layout, visual RTL, touch, and on-screen contrast were not observed.
- No TalkBack/screen reader, so announcement quality was not heard.
- No real Android clipboard test.
- No Cloudflare/Vercel runtime execution, so edge rewrite/header behavior is config-reviewed, not live-verified.
- No Lighthouse/field performance data.
- No `npm ci`, so clean-install reproducibility was not re-proven.
- npm audit results are a snapshot of the registry at audit time.
- `wrangler.toml` was manually reviewed; no TOML parser or Wrangler binary is installed.

---

## Final status

**Functionally complete local-first application: YES.**  
**Verified production build and automated suite: YES.**  
**Verified public launch: NO.**  
**Failed tests: NONE.**  
**Dependency vulnerabilities: NONE (full audit and production audit both 0, after 2026-12-03 remediation).**  
**Release blockers: MP-205 device QA, missing deployment credentials/live URL, uncommitted deployment config, and security hardening gaps.**

**Remediation delta (2026-12-03):** dependency advisories resolved; automated QA pre-flight completed;
Cloudflare Pages runbook prepared. No commit, push, or deployment was performed. MP-205 remains open
because the environment has no browser, ADB, or screen reader.
