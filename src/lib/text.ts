/**
 * On-device text statistics for utility pages.
 *
 * Character counts use grapheme clusters, not UTF-16 code units: an emoji or a
 * letter typed as a base plus a combining mark should count as one character.
 * `String#length` would report "🙂" as two and "👨‍👩‍👧‍👦" as eleven.
 */

function createGraphemeSegmenter(): Intl.Segmenter | null {
  if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') return null
  try {
    return new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  } catch {
    return null
  }
}

const graphemeSegmenter = createGraphemeSegmenter()

/** Number of user-perceived characters (grapheme clusters) in `text`. */
export function countCharacters(text: string): number {
  if (!text) return 0
  if (!graphemeSegmenter) return Array.from(text).length

  let count = 0
  for (const _segment of graphemeSegmenter.segment(text)) count += 1
  return count
}

/** Number of whitespace-separated words; blank input counts as zero. */
export function countWords(text: string): number {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}
