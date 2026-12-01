# QA Audit Results — SkillForge OS V5

**Audit date:** 2026-11-23 · reliability re-audit 2026-11-30 · WP-205 automated sweep 2026-12-01
**Base commit:** `f668623` (Phase 8 docs), reliability changes uncommitted at time of writing
**Environment:** Termux on Android · Node + Vite + Vitest + jsdom · no headless browser, no screen reader
**Rule:** nothing was marked PASS unless it was executed or statically verified here. Visual phone-only checks are `PARTIAL` or `NOT TESTED`.

---

## 1. Inventory

**Routes** (`src/app/routes.tsx`):

| Path | Screen |
| --- | --- |
| `/` | Overview |
| `/marketplace` | Marketplace |
| `/my-skills` | My Skills |
| `/builder` | Builder |
| `/community` | Community |
| `/community/:profileId` | Creator profile (also `/community/layla`) |
| `/profile` | Own profile |
| `/analytics` | Analytics |
| `/settings` | Settings |
| `/notifications` | Honest placeholder (`Roadmap · Planned`) |
| `/help` | Honest placeholder (`Roadmap · Planned`) |
| `/dashboard` | Redirect → `/` |
| `*` | In-app 404 |

**Components:** 19 UI primitives (`src/components/ui`), 8 app-shell modules (`src/app`, including `StorageBanner`), 8 feature areas (`src/features`: overview, marketplace, library, builder, community, analytics, settings, copytext), 6 layout/section groups, 2 pages (`NotFoundPage`, `PlaceholderPage`), plus dashboard, feedback and motion components. Full tree: `find src -type f | sort`.

---

## 2. Priority checks (from `docs/device-qa-checklist.md`)

| # | Check | Result | Evidence |
| --- | --- | --- | --- |
| 1 | 360px, no horizontal page scroll | **PARTIAL** | Structural audit only. `html { overflow-x: clip }`; every intrinsic-wide surface is inside its own scroller: Activity table (`min-w-[22rem]` in `overflow-x-auto`), Editor textarea (`min-w-0` + `overflow-auto`), Tabs (`overflow-x-auto`), Markdown code blocks (`overflow-x-auto`). No fixed pixel widths except `max-w-[1600px]`. **No browser layout engine in Termux — pixel clipping not rendered.** |
| 2 | Arabic RTL / English LTR | **PARTIAL** | 13/13 routes render `dir="rtl"`, `lang="ar"`, one `h1`, and only named controls when Arabic is preseeded (`tests/qa.test.tsx`). English LTR sweep passes for the same 13 routes. Tabs and StarRating arrow keys covered in both directions. 32 logical `ms/me/ps/pe/start/end` utilities; the only physical utility is the symmetric centered Tooltip. **Visual mirroring not rendered (no browser).** |
| 3 | Touch targets and gestures | **PARTIAL** | Static target audit: icon buttons are 28–44px; interactive stars were 20px and are now 24×24px (padding `p-1`, 2px gaps, 24px circles do not overlap). Drawer backdrop is `tabindex="-1"` and untappable by keyboard. **Real finger accuracy not testable here.** |
| 4 | Keyboard | **PASS** | jsdom tests: skip link targets focusable `main`; modal traps Tab, skips backdrop, restores focus on Escape; drawer traps Tab both directions and returns focus; account menu Escape restores trigger focus; Tabs Home/End/arrows (LTR + RTL); StarRating arrows/Home/End (LTR + RTL); navigation closes drawer and focuses the new `main`. |
| 5 | TalkBack announcements | **NOT TESTED** | No Android screen reader in this environment. Structural support exists (`aria-live` toast, `role="img"` chart labels, named icon buttons, `aria-pressed` toggles), but real announcements were not heard. |
| 6 | Contrast, dark + light | **PASS (computed)** | `npm run audit:contrast` → **0 failures**. All text pairs ≥ 4.5; warning icon ≥ 3. Values computed from OKLCH → sRGB relative luminance (WCAG formula), not sampled from a screen. |
| 7 | Reduced motion | **PASS (CSS + state)** | Both `@media (prefers-reduced-motion: reduce)` and `html[data-reduce-motion="true"]` zero animation/transition durations, remove lift/pop/tilt transforms and disable ripple. Settings → Motion persists `"reduce"` and announces it. Visual smoothness not observed on device. |
| 8 | Persistence and data safety | **PASS** | UI-level remount keeps theme, locale/RTL, library, vault and Builder drafts. Delete → confirmation → Undo restored. Export/import round-trip tested, including empty `SKILL.md`; corrupt/empty/version/broken-shape imports rejected without mutating data. Reset requires confirmation. Re-audit 2026-11-30 adds: corrupt app/Builder payloads preserved under recovery keys, global save-failure banner + retry, strict 5MB/50/200k/100 import limits, and restorable three-snapshot backups for both stores (`storage-recovery`, `import-hardening`, `backup-restore`, Builder backup tests). Follow-up 2026-12-01: backup deletion (single and all) now requires explicit confirmation, reports real UTF-8 byte sizes, and distinguishes delete failure from corruption. |

---

## 3. Fixed during the audit

| Severity | Problem | Fix | Verification |
| --- | --- | --- | --- |
| P1 (a11y) | Dark identity avatars: white initials on violet/crimson/teal/amber/rose = 1.91–2.90 | `dark:text-neutral-900` variants | 6.17–9.39 |
| P1 (a11y) | Light rank badge/text: bronze 3.17, silver 2.00, gold 1.72, diamond 1.64 | Light rank tokens `L=0.46` | 5.16–5.83 (badge), 6.48–7.35 (text) |
| P1 (a11y) | Dark danger button: white on `--danger` = 3.11 | Added `--danger-foreground` (white in light, dark in dark) + `@theme` + Button | 4.98 light / 6.17 dark |
| P1 | Interactive stars were 20×20px | `p-1` → 24×24px targets | `npm test` (StarRating) |
| P2 | Tabs RTL detection relied on `getComputedStyle` only | Mirror StarRating: `closest('[dir]')` with computed-style fallback | New `tests/tabs.test.tsx` (LTR + RTL) |
| P2 | Long Markdown tokens could be clipped by `overflow-x: clip` | `break-words` on the Markdown root | `tests/markdown.test.tsx`; visual check remains device-only |
| P1 | Drawer let focus escape / backdrop focusable; no focus target after navigation | Drawer `inert` background, Tab trap, backdrop `tabindex="-1"`, `main tabIndex={-1}` focused on route change, scroll reset | New shell tests |
| P1 | Account dropdown Escape did not restore trigger focus | Escape closes + refocuses trigger; route change closes menu | New shell test |
| P1 | `/community/:unknown` 404 had no `h1` | `EmptyState headingLevel={1}` | New QA route |
| P1 | Builder export with an empty `SKILL.md` failed import | Accept `content: ''` for local skills; still reject malformed entries | New appData + import tests |
| P2 | Arabic locale could flash LTR before hydration | Pre-paint locale/dir script in `index.html` | Manual code inspection; build |
| P2 | Modal content could exceed the viewport on short phones | Bottom-sheet `max-h-[calc(100dvh-…)]`, scrollable body, fixed header/footer | Code inspection + modal tests |
| P2 | Profile back arrow pointed LTR in Arabic; tooltip could overflow narrow screens | `rtl:-scale-x-100`; wrapped, centered tooltip | Code inspection |

No open `P0` or `P1` issues remain in the areas executable here.

---

## 4. Not fixed / requires a real Android device

1. **Visual 360px layout** — horizontal clipping, text truncation, modal sheet fit, Builder editor/line-number alignment. jsdom has no layout engine.
2. **Touch accuracy** — overlapping targets, accidental horizontal drag, long-press behaviour.
3. **TalkBack** — announcement order and wording for sidebar, drawer toggle, stars, toasts, charts and placeholders.
4. **Visual RTL mirroring** — drawer side, topbar order, Builder panels, icon direction, mixed-script punctuation.
5. **On-screen contrast** — computed values pass, but real panel brightness/anti-aliasing was not observed.
6. **OS-level reduced motion** — CSS is correct, but Android “Remove animations” behaviour was not observed.
7. **SPA fallback** — unknown paths return HTTP 200 in Vite preview (in-app 404 renders). Host rewrites are still required at deploy time.
8. **No `axe-core`** — accessibility evidence is structural + jsdom, not a full automated audit.

Use `docs/device-qa-checklist.md` and report findings in its template.

---

## 5. Gate evidence

```text
git diff --check                     clean
npm run typecheck                    pass
npm run lint                         pass
npm test                             200/200 tests, 29 files
npm run audit:contrast               0 failures
npm run build                        2219 modules, pass
npm run verify                       typecheck + lint + test + contrast + build, pass
production preview                   15/15 paths → HTTP 200 + 3/3 assets → HTTP 200 (2026-12-01 sweep)
```

**Bundle:** CSS 76.01KB (13.07KB gzip) · app JS 360.74KB (94.11KB gzip) · vendor 314.91KB (100.23KB gzip).

**Interactive routes in preview:** `/`, `/marketplace`, `/my-skills`, `/builder`, `/community`, `/community/layla`, `/community/this-profile-does-not-exist`, `/profile`, `/analytics`, `/copy`, `/settings`, `/notifications`, `/help`, `/this-route-does-not-exist`, `/dashboard`.

---

## 6. WP-205 partial execution (2026-12-01)

**Executed and passed here:**

- Production preview (`vite preview`) returned HTTP 200 with `<div id="root">` for all 15 routes above.
- The three built assets linked from `dist/index.html` returned HTTP 200
  (`index-B11f51Zq.js`, `index-CgEEyFBa.css`, `react-CJ7r-_42.js`).
- Result: `sweep-failures:0`. This proves routing/asset delivery, not visual layout.

**Still `NOT TESTED` — requires a real Android device and browser:**

- 360px visual layout and horizontal-overflow observation.
- Visual RTL mirroring (drawer side, topbar order, Builder panels, icon direction).
- Real touch accuracy and gesture behaviour.
- TalkBack announcement order and wording.
- Real Android clipboard behaviour.
- On-screen contrast and anti-aliasing.
- OS-level reduced-motion behaviour.

Do **not** promote these to `PASS` without running `docs/device-qa-checklist.md` on a device.
