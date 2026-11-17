import type { Rank } from '@/types/domain'
import type { TranslationKey } from '@/lib/i18n'

export interface RankInfo {
  readonly id: Rank
  readonly min: number
  readonly labelKey: TranslationKey
  readonly badge: string
  readonly text: string
  readonly bar: string
  readonly orb: string
}

/** Bronze 0–999 · Silver 1000–2499 · Gold 2500–5999 · Diamond Elite ≥6000. */
export const RANKS: readonly RankInfo[] = [
  {
    id: 'bronze',
    min: 0,
    labelKey: 'overview.rank.bronze',
    badge: 'border-rank-bronze/35 bg-rank-bronze/15 text-rank-bronze',
    text: 'text-rank-bronze',
    bar: 'bg-rank-bronze',
    orb: 'bg-rank-bronze/20',
  },
  {
    id: 'silver',
    min: 1000,
    labelKey: 'overview.rank.silver',
    badge: 'border-rank-silver/35 bg-rank-silver/15 text-rank-silver',
    text: 'text-rank-silver',
    bar: 'bg-rank-silver',
    orb: 'bg-rank-silver/20',
  },
  {
    id: 'gold',
    min: 2500,
    labelKey: 'overview.rank.gold',
    badge: 'border-rank-gold/35 bg-rank-gold/15 text-rank-gold',
    text: 'text-rank-gold',
    bar: 'bg-rank-gold',
    orb: 'bg-rank-gold/20',
  },
  {
    id: 'diamond',
    min: 6000,
    labelKey: 'overview.rank.diamond',
    badge: 'border-rank-diamond/35 bg-rank-diamond/15 text-rank-diamond',
    text: 'text-rank-diamond',
    bar: 'bg-rank-diamond',
    orb: 'bg-rank-diamond/20',
  },
]

export function rankInfo(rank: Rank): RankInfo {
  return RANKS.find((entry) => entry.id === rank) ?? RANKS[0]
}

/** Resolve the rank for an XP total. NaN clamps to Bronze; Infinity reaches the top rank. */
export function rankForXp(xp: number): Rank {
  const safeXp = Number.isNaN(xp) ? 0 : Math.max(0, xp)
  let current: Rank = 'bronze'
  for (const entry of RANKS) {
    if (safeXp >= entry.min) current = entry.id
  }
  return current
}

export interface RankProgress {
  readonly rank: Rank
  readonly next: Rank | null
  /** XP earned inside the current rank. */
  readonly into: number
  /** XP span of the current rank (0 for the top rank). */
  readonly span: number
  /** XP still required to reach the next rank (0 at the top). */
  readonly remaining: number
  readonly percent: number
  readonly isMax: boolean
}

export function rankProgress(xp: number): RankProgress {
  const safeXp = Number.isNaN(xp) ? 0 : Math.max(0, xp)
  const rank = rankForXp(safeXp)
  const index = RANKS.findIndex((entry) => entry.id === rank)
  const floor = RANKS[index]?.min ?? 0
  const nextInfo = RANKS[index + 1] ?? null
  const span = nextInfo ? nextInfo.min - floor : 0
  const into = Math.max(0, safeXp - floor)
  const percent = nextInfo ? Math.min(100, (into / span) * 100) : 100

  return {
    rank,
    next: nextInfo?.id ?? null,
    into,
    span,
    remaining: nextInfo ? Math.max(0, nextInfo.min - safeXp) : 0,
    percent,
    isMax: nextInfo === null,
  }
}
