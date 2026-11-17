import { describe, expect, it } from 'vitest'
import { demoProfiles } from '@/data/demo'
import { RANKS, rankForXp, rankInfo, rankProgress } from '@/lib/rank'

describe('rank thresholds', () => {
  it('resolves every published boundary', () => {
    expect(rankForXp(-100)).toBe('bronze')
    expect(rankForXp(0)).toBe('bronze')
    expect(rankForXp(999)).toBe('bronze')
    expect(rankForXp(1000)).toBe('silver')
    expect(rankForXp(2499)).toBe('silver')
    expect(rankForXp(2500)).toBe('gold')
    expect(rankForXp(3420)).toBe('gold')
    expect(rankForXp(5999)).toBe('gold')
    expect(rankForXp(6000)).toBe('diamond')
    expect(rankForXp(25000)).toBe('diamond')
  })

  it('treats invalid XP as Bronze', () => {
    expect(rankForXp(Number.NaN)).toBe('bronze')
    expect(rankForXp(Number.POSITIVE_INFINITY)).toBe('diamond')
  })

  it('keeps rank metadata in ascending order', () => {
    expect(RANKS.map((rank) => rank.id)).toEqual(['bronze', 'silver', 'gold', 'diamond'])
    expect(RANKS.map((rank) => rank.min)).toEqual([0, 1000, 2500, 6000])
    expect(rankInfo('diamond').labelKey).toBe('overview.rank.diamond')
  })
})

describe('rank progress', () => {
  it('reports progress inside Bronze', () => {
    const progress = rankProgress(0)
    expect(progress).toMatchObject({
      rank: 'bronze',
      next: 'silver',
      into: 0,
      span: 1000,
      remaining: 1000,
      percent: 0,
      isMax: false,
    })
  })

  it('reports progress inside Gold for the demo profile', () => {
    const progress = rankProgress(3420)
    expect(progress.rank).toBe('gold')
    expect(progress.next).toBe('diamond')
    expect(progress.into).toBe(920)
    expect(progress.span).toBe(3500)
    expect(progress.remaining).toBe(2580)
    expect(progress.percent).toBeCloseTo((920 / 3500) * 100, 5)
  })

  it('caps the top rank at 100%', () => {
    const progress = rankProgress(7240)
    expect(progress.rank).toBe('diamond')
    expect(progress.next).toBeNull()
    expect(progress.percent).toBe(100)
    expect(progress.remaining).toBe(0)
    expect(progress.isMax).toBe(true)
  })
})

describe('demo identity colours', () => {
  it('keeps identity independent from rank', () => {
    const hakim = demoProfiles.find((profile) => profile.id === 'hakim')
    const shaitan = demoProfiles.find((profile) => profile.id === 'shaitan')
    const khalid = demoProfiles.find((profile) => profile.id === 'khalid')

    expect([hakim?.rank, hakim?.identityColor]).toEqual(['gold', 'violet'])
    expect([shaitan?.rank, shaitan?.identityColor]).toEqual(['silver', 'crimson'])
    expect([khalid?.rank, khalid?.identityColor]).toEqual(['bronze', 'ivory'])
  })

  it('keeps demo XP consistent with the declared ranks', () => {
    for (const profile of demoProfiles) {
      expect(rankForXp(profile.xp)).toBe(profile.rank)
      expect(profile.isDemo).toBe(true)
    }
  })
})
