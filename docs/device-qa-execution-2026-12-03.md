# Android Device QA — Execution Record (2026-12-03)

**Checklist:** `docs/device-qa-checklist.md`  
**Device available to the agent:** Android 13, model `2201117SY` (Termux environment)  
**Tooling available:** Node `v24.17.0`, npm `11.17.0`, Vite preview, curl  
**Tooling unavailable:** Chrome/Chromium binary, ADB, Termux:API, TalkBack, screen capture, layout engine

> **Honest status:** the automated/static portion is complete and passing. The physical-device
> portion (visual layout, touch, TalkBack, on-screen contrast, OS reduced motion, real reload) is
> **NOT TESTED** and is not claimed as passed. This record lists exactly what was verified and
> what the device owner still needs to do.

---

## 1. Verification run (automated)

All commands were run from the project root against the post-dependency-upgrade tree.

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Tests | `npm test` | **200/200** in 29 files, 130.49 s |
| Contrast (computed) | `npm run audit:contrast` | **0 failures** |
| Build | `npm run build` | exit 0, 2,219 modules |
| Production sweep | `vite preview` + curl | **15/15 routes HTTP 200**, `sweep-failures:0` |
| Assets | curl | JS, CSS, manifest, favicon, OG, robots, `_redirects`, `_headers` all 200 |
| Dependency audit | `npm audit` | **0 vulnerabilities** |
| Production-only audit | `npm audit --omit=dev` | **0 vulnerabilities** |

Build output:

```text
dist/index.html                 3.23 kB │ gzip:   1.19 kB
dist/assets/index-*.css        76.01 kB │ gzip:  13.07 kB
dist/assets/react-*.js        314.91 kB │ gzip: 100.23 kB
dist/assets/index-*.js        360.79 kB │ gzip:  94.14 kB
```

---

## 2. Static pre-flight by checklist axis

### 2.1 RTL / Arabic — **PASS (code + tests), visual NOT TESTED**

Verified by inspecting every direction-sensitive utility and the keyboard handlers:

| Check | Evidence | Status |
|---|---|---|
| No physical `ml/mr/pl/pr/left/right/text-left/text-right` layout utilities | Repository-wide grep; only `left-1/2 -translate-x-1/2` in `Tooltip` (intentional centering) | PASS |
| Logical spacing used (`ms/me/ps/pe/start/end`, `border-e`) | `Sidebar`, `Topbar`, `Modal`, `MarkdownView`, `Select` | PASS |
| Directional icons mirror in RTL | `rtl:-scale-x-100` / `rtl:rotate-180` in Sidebar, SkillCard, ProfilePage, Hero | PASS |
| Tabs arrow keys follow visual direction | `Tabs.handleKeyDown` reads `dir` and reverses ArrowLeft/Right | PASS (code) |
| Star rating arrow keys follow visual direction | `StarRating` reads `dir`; Home/End supported | PASS (code) |
| Locale applied before first paint | Inline script in `index.html` sets `lang`/`dir` from storage/detector | PASS (code) |
| Locale switch updates `documentElement` | `I18nProvider` effect | PASS |
| Drawer opens from the start edge in RTL | `drawer-panel absolute inset-y-0 start-0` | PASS (code) |
| No visual mirroring/clipping | Requires rendered layout | **NOT TESTED** |

### 2.2 360 px layout and horizontal overflow — **PARTIAL**

Static review found no page-level fixed width that would exceed a 360 px viewport:

- `BuilderPage` uses `w-full max-w-[1600px]` with responsive padding.
- `ActivityList` table is `min-w-[22rem]` (352 px) but is wrapped in `overflow-x-auto` inside the
  card, so it scrolls locally rather than moving the page.
- `EditorPanel` gutter is `w-14`; the editor is `min-w-0 flex-1 overflow-auto`.
- `Tabs` is `w-full max-w-full overflow-x-auto`.
- `Marketplace` filter grid collapses to one column below `sm`.

Actual clipping, text truncation, and modal sheet fit require a layout engine. **NOT TESTED.**

### 2.3 Touch targets — **PASS (WCAG 2.2 AA), device comfort NOT TESTED**

WCAG 2.2 SC 2.5.8 (AA) requires 24×24 CSS px. All sampled interactive controls meet it. Several are below
the 44 px Apple/Android guideline, which is a usability consideration rather than an AA failure:

| Control | Size | Note |
|---|---|---|
| Modal close | `size-9` = 36 px | ≥24, <44 |
| Mobile drawer close | `size-9` = 36 px | ≥24, <44 |
| Topbar icon buttons | `size-9` = 36 px (40 px at `sm`) | ≥24, <44 |
| Theme toggle | `size-9` = 36 px (40 px at `sm`) | ≥24, <44 |
| Language toggle | `h-9` = 36 px (40 px at `sm`) | ≥24, <44 |
| Skill card favorite/save | `size-9` = 36 px | ≥24, <44 |
| Tabs | ~32 px tall (`py-1.5` + `text-sm`) | ≥24, <44 |
| Star rating | 20 px icon + `p-1` = 28 px | ≥24, <44 |
| Toast close | `size-7` = 28 px | ≥24, <44 |
| Desktop sidebar collapse | `size-8` = 32 px | desktop only (`lg`) |
| Primary/secondary buttons (`md`) | `h-11` = 44 px | meets guideline |
| Large buttons | `h-12` = 48 px | meets guideline |

Real overlap, accidental horizontal drag, and long-press behaviour are **NOT TESTED**.

### 2.4 Keyboard — **PASS (code + tests)**

- Skip link is the first focusable element and targets `#main-content`.
- Modal implements focus trap, Escape, scroll lock, and focus restoration (`Modal.tsx`).
- Mobile drawer implements the same plus `inert` on the background (`AppShell.tsx`).
- Tabs implement Arrow/Home/End and a single tab stop.
- Star rating implements Arrow/Home/End with RTL awareness.
- Focus-visible outlines are defined across controls and the contrast audit includes the ring.

Physical Bluetooth/USB keyboard behaviour is **NOT TESTED**.

### 2.5 TalkBack — **PARTIAL (structure only)**

| Check | Evidence | Status |
|---|---|---|
| Sidebar announced with a name | `role="dialog"` + `aria-label={t('nav.sidebarLabel')}` | PASS (code) |
| Menu button announces open/close | `aria-label` swaps with state | PASS (code) |
| Icon buttons have functional names | `tests/qa.test.tsx` asserts an accessible name for every button/link on all routes | PASS (test) |
| Stars announce rating | `radiogroup` + per-star `aria-label` + `sr-only` live text | PASS (code) |
| Decorative icons hidden | `aria-hidden="true"` on icons | PASS (code) |
| Toast announced | `aria-live="polite"` container + `role="status"` item | PASS (code) |
| Charts announced as one image | `role="img"` + `aria-label` on chart containers | PASS (code) |
| Chart per-bar values reachable | Bars carry `aria-label`, but descendants of `role="img"` are presentational; the summary is announced, individual bars likely are not | **PARTIAL** |
| Placeholder announces “Roadmap · Planned” | Badge text inside the page | PASS (code) |
| Actual announcement quality | Requires TalkBack | **NOT TESTED** |

### 2.6 Contrast and themes — **PARTIAL**

- Computed contrast audit: **0 failures** across all token pairs (dark and light).
- Physical screen readability, anti-aliasing, and category badge legibility: **NOT TESTED**.

### 2.7 Reduced motion — **PASS (code), OS-level NOT TESTED**

- `MotionProvider` combines `prefers-reduced-motion: reduce` with the in-app `reduce` override.
- `html[data-reduce-motion='true']` disables animation/transition durations, ripple, and
  transform-based lift/tilt/pop.
- `@media (prefers-reduced-motion: reduce)` applies the same globally.
- Theme transition only runs under `prefers-reduced-motion: no-preference`.
- Android “Remove animations” was not toggled: **NOT TESTED**.

### 2.8 Persistence and data management — **PASS (tests), real reload NOT TESTED**

Automated coverage exists for save/reload, corrupt payload recovery, import rejection, backup
create/restore/delete, and delete confirmation. A real browser reload on the device is **NOT TESTED**.

---

## 3. Defects found by the static pre-flight

No functional RTL or responsive-width defect was found in code.

| ID | Finding | Severity | Action |
|---|---|---|---|
| QA-S1 | Several controls are 28–36 px, below the 44 px comfort guideline (table above) | Low (AA passes) | Decide after device pass; enlarge hit areas if taps feel cramped |
| QA-S2 | Chart `role="img"` makes per-bar `aria-label`s presentational, so only the summary is announced | Low–Medium | Add a visually hidden data table or enrich the summary label |
| QA-S3 | `ActivityList` table is 352 px wide; intended to scroll inside its card | Info | Confirm on device that only the card scrolls |
| QA-S4 | Unknown routes return HTTP 200 (SPA fallback), not a server 404 | Low | Accept or add a Pages Function |

No code was changed for QA-S1–S4 in this pass, because the fixes are visual/behavioural and should
be validated on the device rather than applied speculatively.

---

## 4. What the device owner still needs to do (≈20 minutes)

1. From the project root, start the production preview:

   ```bash
   npm run build
   npm run preview
   ```

2. Open Chrome on the phone at `http://127.0.0.1:4173` (Desktop site **off**).
3. Follow `docs/device-qa-checklist.md` sections 1–8.
4. Record results in the final table and report any deviation using the template in section 9.

Suggested order (highest risk first):

1. 360 px horizontal overflow on `/builder`, `/marketplace`, `/analytics`.
2. Arabic RTL mirroring on `/` and `/builder`.
3. Tap comfort on skill-card favorite/save and modal close.
4. TalkBack on `/`, `/marketplace`, `/analytics`.
5. System “Remove animations” with Motion = System.
6. Dark/light contrast on category badges.
7. Reload persistence and backup delete confirmation.

When results are reported, failed items will be fixed and the full verification suite re-run.

---

## 5. Final status

| Axis | Automated/static | Real device |
|---|---|---|
| 360 px / no horizontal scroll | Partial (code review) | **NOT TESTED** |
| RTL / Arabic | PASS (code + tests) | **NOT TESTED** |
| Touch | PASS (WCAG 2.2 AA sizes) | **NOT TESTED** |
| Keyboard | PASS (code + tests) | **NOT TESTED** |
| TalkBack | Partial (structure) | **NOT TESTED** |
| Contrast | PASS (computed) | **NOT TESTED** |
| Reduced motion | PASS (code) | **NOT TESTED** |
| Persistence | PASS (tests) | **NOT TESTED** |

**Conclusion:** no automated regression was found, but MP-205 remains open until the physical
checks above are executed and recorded. This record must not be read as a device-QA pass.
