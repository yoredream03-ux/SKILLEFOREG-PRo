# Design System Reference

Source of truth: `src/styles/index.css`. This document explains how to consume the tokens and
component APIs without inventing new styles.

## 1. Colour tokens

Raw values live in `:root` (light) and `.dark`; Tailwind utilities are mapped in `@theme inline`.

| Token | Utility | Use |
| --- | --- | --- |
| `--background` | `bg-background` | Page background |
| `--surface` | `bg-surface` | Cards, bars, menus |
| `--surface-muted` | `bg-surface-muted` | Subtle fills, pressed states, skeletons |
| `--border` | `border-border-subtle` | All dividers and outlines |
| `--foreground` | `text-foreground` | Primary text |
| `--muted-foreground` | `text-muted` | Secondary text, captions |
| `--primary` | `bg-primary` / `text-primary` | Brand actions, links, focus |
| `--primary-hover` | `bg-primary-hover` | Hover state of primary |
| `--primary-foreground` | `text-primary-foreground` | Text on primary |
| `--accent` | `text-accent` | Gradient partner, highlights |
| `--success` / `--danger` | `text-success`, `text-danger` | Positive / negative semantics |
| `--ring` | `outline-ring` | Focus outline |

Rules:

- Never use raw palette classes (`bg-indigo-500`) in product components. The gradient logo mark and
  `--accent` pairing are the only intentional exceptions.
- Opacity modifiers are allowed (`bg-primary/10`, `text-danger`), because semantics survive.
- Status colour is always paired with a text label (never colour alone).

## 2. Typography

| Role | Classes |
| --- | --- |
| Display / hero | `text-4xl sm:text-6xl font-extrabold tracking-tight` |
| Page title (h1) | `text-3xl sm:text-5xl font-extrabold tracking-tight` |
| Section title (h2) | `text-3xl sm:text-4xl font-bold` |
| Card title (h3) | `text-base sm:text-lg font-bold` |
| Body | `text-base text-muted` (lead) / `text-sm` (dense) |
| Eyebrow | `text-xs font-bold tracking-[0.18em] uppercase text-primary` |
| Numeric data | add `tabular-nums` |

Font stack: Inter (if present on device) → system UI → Noto Sans/Kufi Arabic. No network fonts.

## 3. Spacing, radius, elevation

- Spacing follows Tailwind's 4px scale; page gutters are owned by `.container-page`
  (`1.25rem` mobile → `2rem` ≥768px, max width 76rem).
- Radius: controls use `rounded-pill`, containers `rounded-card` (1rem), small chips `rounded-xl`.
- Elevation: `shadow-card` at rest, `shadow-card-hover` on interactive hover. No other shadows.

## 4. Motion

| Token | Utility | Behaviour |
| --- | --- | --- |
| `--animate-fade-up` | `animate-fade-up` | 14px rise + fade, 600ms |
| `--animate-fade-in` | `animate-fade-in` | opacity only, 400ms |
| `--animate-scale-in` | `animate-scale-in` | 97% → 100%, 250ms |
| `.chart-bar` | — | scaleY grow for dashboard bars |

Guidelines:

- Entrance animation only, no looping decoration.
- Stagger with `style={{ animationDelay: \`${index * 60}ms\` }}` (max 6 items).
- All animation is disabled automatically under `prefers-reduced-motion: reduce`.

## 5. Components

### Button / ButtonLink

```tsx
<Button variant="primary" size="md" isLoading={pending} onClick={save}>Save</Button>
<ButtonLink to="/pricing" variant="secondary" size="lg">Pricing</ButtonLink>
```

- `variant`: `primary | secondary | ghost` (default `primary`)
- `size`: `sm | md | lg` (default `md`)
- `isLoading`: adds spinner, `aria-busy`, and disables interaction
- Extends native button props and `LinkProps` respectively

### Card

```tsx
<Card interactive className="p-6">…</Card>
```

`interactive` adds hover lift + stronger shadow (auto-disabled for reduced motion).

### Badge

```tsx
<Badge tone="success" withDot>Success</Badge>
```

`tone`: `neutral | primary | success | warning | danger`. `withDot` adds a current-colour dot.

### Container / PageHeader / SectionHeading

- `Container` — centred page width and gutters.
- `PageHeader` — surface band with eyebrow, `<h1>`, lead and optional actions slot.
- `SectionHeading` — `<h2>` block with centred or start alignment; pass `titleId` when the section
  uses `aria-labelledby`.

### Skeleton

`<Skeleton className="h-8 w-32" />` — decorative only (`aria-hidden`), used inside `aria-hidden`
loading containers.

### Layout

- `Navbar` — sticky, blurred, mobile sheet with `aria-expanded`/`aria-controls`, closes on `Escape`
  and on navigation.
- `Footer` — brand column + link groups from `src/lib/content.ts`.
- `Logo` — inline gradient mark, no image request.

## 6. RTL checklist

1. Use logical utilities: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`.
2. Directional icons get `rtl:rotate-180` (arrows) or `rtl:scale-x-[-1]` (trend lines).
3. Never hard-code `left`/`right` or `text-left`/`text-right`; use `text-start`/`text-end`.
4. Test with both locales: the layout must mirror, text must not clip, and charts keep left-to-right
   time order inside their own container.
5. Numbers stay Latin digits by design (`ar-u-nu-latn`).

## 7. Adding a component

1. Put primitives in `src/components/ui`, domain components next to their section.
2. Accept `className` and spread native props; merge with `cn()`.
3. Use tokens only; no colour literals.
4. Provide accessible name/role; prefer native semantics (`button`, `nav`, `details`, `table`).
5. Add a spec in `tests/` when behaviour is non-trivial.
6. Document new tokens or props here.
