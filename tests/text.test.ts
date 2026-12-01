import { describe, expect, it } from 'vitest'
import { countCharacters, countWords } from '@/lib/text'

describe('text statistics', () => {
  it('counts user-perceived characters, not UTF-16 code units', () => {
    expect(countCharacters('')).toBe(0)
    expect(countCharacters('Hello')).toBe(5)
    // Astral-plane emoji are two UTF-16 units but a single character.
    expect(countCharacters('🙂')).toBe(1)
    expect(countCharacters('a🙂b')).toBe(3)
    // ZWJ sequences and combining marks stay one grapheme cluster.
    expect(countCharacters('👨‍👩‍👧‍👦')).toBe(1)
    expect(countCharacters('e\u0301')).toBe(1)
  })

  it('counts whitespace-separated words and treats blank input as empty', () => {
    expect(countWords('')).toBe(0)
    expect(countWords('   \n\t ')).toBe(0)
    expect(countWords('Hello')).toBe(1)
    expect(countWords('  one   two\nthree  ')).toBe(3)
    expect(countWords('🙂 🙂')).toBe(2)
  })
})
