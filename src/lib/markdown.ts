/**
 * Small, dependency-free Markdown parser for SKILL.md previews.
 *
 * It intentionally produces a token tree instead of an HTML string: the React
 * renderer never uses `dangerouslySetInnerHTML`, and raw HTML is treated as
 * plain text. Links are restricted to http(s), mailto, absolute paths and
 * fragments so `javascript:` and `data:` URLs can never become anchors.
 */

export type InlineToken =
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'code'; readonly value: string }
  | { readonly kind: 'strong'; readonly children: readonly InlineToken[] }
  | { readonly kind: 'em'; readonly children: readonly InlineToken[] }
  | { readonly kind: 'link'; readonly href: string; readonly children: readonly InlineToken[] }

export type MarkdownBlock =
  | { readonly kind: 'heading'; readonly level: number; readonly children: readonly InlineToken[] }
  | { readonly kind: 'paragraph'; readonly children: readonly InlineToken[] }
  | { readonly kind: 'list'; readonly ordered: boolean; readonly items: readonly (readonly InlineToken[])[] }
  | { readonly kind: 'code'; readonly language: string; readonly value: string }
  | { readonly kind: 'quote'; readonly children: readonly InlineToken[] }
  | { readonly kind: 'hr' }

/** Allowlist for link targets. Anything else renders as plain text. */
export function safeHref(raw: string): string | null {
  const href = raw.trim()
  if (!href) return null
  if (/^https?:\/\//i.test(href)) return href
  if (/^mailto:/i.test(href)) return href
  // Protocol-relative URLs can escape the current origin.
  if (href.startsWith('//')) return null
  if (href.startsWith('/') || href.startsWith('#')) return href
  return null
}

const INLINE_SOURCE =
  '(`[^`\\n]+`|\\[([^\\]\\n]+)\\]\\(([^)\\s]+)\\)|\\*\\*([^*\\n]+)\\*\\*|__([^_\\n]+)__|\\*([^*\\n]+)\\*|_([^_\\n]+)_)'

/** Parse a single line of inline Markdown into safe tokens. */
export function parseInline(source: string): InlineToken[] {
  const tokens: InlineToken[] = []
  // A local regex keeps recursive calls (bold inside links) independent.
  const pattern = new RegExp(INLINE_SOURCE, 'g')
  let lastIndex = 0

  for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: source.slice(lastIndex, match.index) })
    }

    const whole = match[0]

    if (whole.startsWith('`')) {
      tokens.push({ kind: 'code', value: whole.slice(1, -1) })
    } else if (match[2] !== undefined && match[3] !== undefined) {
      const href = safeHref(match[3])
      const children = parseInline(match[2])
      if (href) {
        tokens.push({ kind: 'link', href, children })
      } else {
        // Unsafe scheme: keep the label, drop the URL entirely.
        tokens.push(...children)
      }
    } else if (match[4] !== undefined || match[5] !== undefined) {
      tokens.push({ kind: 'strong', children: parseInline(match[4] ?? match[5] ?? '') })
    } else {
      tokens.push({ kind: 'em', children: parseInline(match[6] ?? match[7] ?? '') })
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < source.length) {
    tokens.push({ kind: 'text', value: source.slice(lastIndex) })
  }

  return tokens
}

function isFence(line: string): RegExpExecArray | null {
  return /^\s*```(.*)$/.exec(line)
}

function isHr(line: string): boolean {
  const compact = line.replace(/\s/g, '')
  return compact.length >= 3 && /^(\*{3,}|-{3,}|_{3,})$/.test(compact)
}

const headingPattern = /^(#{1,6})\s+(.*)$/
const quotePattern = /^>\s?(.*)$/
const unorderedPattern = /^\s{0,2}[-*+]\s+(.*)$/
const orderedPattern = /^\s{0,2}\d+[.)]\s+(.*)$/

/** Parse a full Markdown document into block tokens. */
export function parseMarkdown(source: string): MarkdownBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: MarkdownBlock[] = []
  let paragraph: string[] = []
  let index = 0

  function flushParagraph() {
    if (paragraph.length === 0) return
    blocks.push({ kind: 'paragraph', children: parseInline(paragraph.join(' ')) })
    paragraph = []
  }

  while (index < lines.length) {
    const line = lines[index]
    const trimmed = line.trim()

    if (!trimmed) {
      flushParagraph()
      index += 1
      continue
    }

    const fence = isFence(line)
    if (fence) {
      flushParagraph()
      const language = fence[1].trim().replace(/[^a-z0-9-]/gi, '').slice(0, 24)
      const code: string[] = []
      index += 1
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        code.push(lines[index])
        index += 1
      }
      if (index < lines.length) index += 1
      blocks.push({ kind: 'code', language, value: code.join('\n') })
      continue
    }

    const heading = headingPattern.exec(trimmed)
    if (heading) {
      flushParagraph()
      blocks.push({
        kind: 'heading',
        level: Math.min(6, heading[1].length),
        children: parseInline(heading[2]),
      })
      index += 1
      continue
    }

    if (isHr(trimmed)) {
      flushParagraph()
      blocks.push({ kind: 'hr' })
      index += 1
      continue
    }

    const quote = quotePattern.exec(trimmed)
    if (quote) {
      flushParagraph()
      const parts: string[] = []
      while (index < lines.length) {
        const current = quotePattern.exec(lines[index].trim())
        if (!current) break
        parts.push(current[1])
        index += 1
      }
      blocks.push({ kind: 'quote', children: parseInline(parts.join(' ')) })
      continue
    }

    const unordered = unorderedPattern.exec(line)
    const ordered = orderedPattern.exec(line)
    if (unordered || ordered) {
      flushParagraph()
      const isOrdered = Boolean(ordered)
      const items: InlineToken[][] = []
      while (index < lines.length) {
        const next = isOrdered ? orderedPattern.exec(lines[index]) : unorderedPattern.exec(lines[index])
        if (!next) break
        items.push(parseInline(next[1]))
        index += 1
      }
      blocks.push({ kind: 'list', ordered: isOrdered, items })
      continue
    }

    paragraph.push(trimmed)
    index += 1
  }

  flushParagraph()
  return blocks
}
