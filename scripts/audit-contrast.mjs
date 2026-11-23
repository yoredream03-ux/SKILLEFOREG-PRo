/**
 * Reproducible contrast audit for the light/dark design tokens.
 *
 * Parses OKLCH tokens from `src/styles/index.css`, converts them to sRGB,
 * and checks WCAG 2.1 contrast for the pairs the UI actually composes:
 * surface text, category/identity chips, avatar initials, rank badges and
 * the danger button.
 *
 * Usage: npm run audit:contrast
 * Exits non-zero when any pair misses its threshold.
 */
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/styles/index.css', import.meta.url), 'utf8')
const THRESHOLD_TEXT = 4.5
const THRESHOLD_ICON = 3

function block(pattern) {
  const match = css.match(pattern)
  if (!match) throw new Error(`Token block not found: ${pattern}`)
  return match[1]
}

function tokens(source) {
  const out = {}
  for (const match of source.matchAll(
    /--([\w-]+):\s*oklch\(([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/g,
  )) {
    out[match[1]] = [Number(match[2]), Number(match[3]), Number(match[4])]
  }
  return out
}

/** OKLCH → linear sRGB → gamma-encoded sRGB, clamped to [0, 1]. */
function toRgb([L, C, h]) {
  const radians = (h * Math.PI) / 180
  const a = C * Math.cos(radians)
  const b = C * Math.sin(radians)
  const lPrime = L + 0.3963377774 * a + 0.2158037573 * b
  const mPrime = L - 0.1055613458 * a - 0.0638541728 * b
  const sPrime = L - 0.0894841775 * a - 1.291485548 * b
  const l = lPrime ** 3
  const m = mPrime ** 3
  const s = sPrime ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map((value) => (value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055))
    .map((value) => Math.min(1, Math.max(0, value)))
}

function luminance(color) {
  const [r, g, b] = color.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const first = luminance(a)
  const second = luminance(b)
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

/** Flatten `foreground` at `alpha` over `background` (what `/15` utilities do). */
function mix(foreground, background, alpha) {
  return foreground.map((value, index) => value * alpha + background[index] * (1 - alpha))
}

const WHITE = [1, 1, 1]
/** Tailwind v4 neutral-900. */
const NEUTRAL_900 = toRgb([0.205, 0, 0])

let failures = 0
function check(label, ratio, minimum) {
  const pass = ratio >= minimum
  if (!pass) failures += 1
  console.log(
    `${label.padEnd(42)} ${ratio.toFixed(2).padStart(6)}  ${pass ? 'PASS' : 'FAIL'} (>= ${minimum})`,
  )
}

for (const [mode, pattern] of [
  ['LIGHT', /:root\s*\{([^}]*)\}/],
  ['DARK', /\.dark\s*\{([^}]*)\}/],
]) {
  const tokenValues = tokens(block(pattern))
  const colors = Object.fromEntries(
    Object.entries(tokenValues).map(([name, value]) => [name, toRgb(value)]),
  )
  const surface = colors.surface

  console.log(`\n=== ${mode} ===`)

  for (const [fg, bg] of [
    ['foreground', 'background'],
    ['foreground', 'surface'],
    ['muted-foreground', 'background'],
    ['muted-foreground', 'surface'],
    ['primary', 'background'],
    ['primary', 'surface'],
    ['success', 'surface'],
    ['danger', 'surface'],
  ]) {
    check(`${fg} on ${bg}`, contrast(colors[fg], colors[bg]), THRESHOLD_TEXT)
  }

  // Warning is used as an icon (3:1) and as 12% badge text where it passes.
  check('warning icon on surface', contrast(colors.warning, surface), THRESHOLD_ICON)
  check(
    'danger-foreground on danger',
    contrast(colors['danger-foreground'], colors.danger),
    THRESHOLD_TEXT,
  )

  for (const name of Object.keys(colors).filter((key) => key.startsWith('category-'))) {
    check(`${name} chip`, contrast(colors[name], mix(colors[name], surface, 0.12)), THRESHOLD_TEXT)
  }

  for (const name of Object.keys(colors).filter((key) => key.startsWith('identity-'))) {
    const foreground = name === 'identity-ivory' ? colors.foreground : colors[name]
    check(`${name} soft`, contrast(foreground, mix(colors[name], surface, 0.15)), THRESHOLD_TEXT)
  }

  for (const name of Object.keys(colors).filter((key) => key.startsWith('identity-'))) {
    // Light mode: white initials except ivory. Dark mode: neutral-900 everywhere.
    const foreground =
      mode === 'DARK' || name === 'identity-ivory' ? NEUTRAL_900 : WHITE
    check(`${name} avatar`, contrast(foreground, colors[name]), THRESHOLD_TEXT)
  }

  for (const name of ['rank-bronze', 'rank-silver', 'rank-gold', 'rank-diamond']) {
    check(`${name} badge`, contrast(colors[name], mix(colors[name], surface, 0.15)), THRESHOLD_TEXT)
    check(`${name} text on surface`, contrast(colors[name], surface), THRESHOLD_TEXT)
  }
}

console.log(`\nFAILURES: ${failures}`)
process.exit(failures === 0 ? 0 : 1)
