import { useMemo, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import {
  parseMarkdown,
  type InlineToken,
  type MarkdownBlock,
} from '@/lib/markdown'

export interface MarkdownViewProps {
  readonly content: string
  readonly className?: string
  /** Shift embedded document headings down so a page keeps a single h1. */
  readonly headingOffset?: number
}

function renderInline(tokens: readonly InlineToken[]): ReactNode[] {
  return tokens.map((token, index) => {
    switch (token.kind) {
      case 'code':
        return (
          <code
            key={index}
            className="rounded-md bg-surface-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
          >
            {token.value}
          </code>
        )
      case 'strong':
        return <strong key={index}>{renderInline(token.children)}</strong>
      case 'em':
        return <em key={index}>{renderInline(token.children)}</em>
      case 'link': {
        const external = /^https?:\/\//i.test(token.href)
        return (
          <a
            key={index}
            href={token.href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer noopener' : undefined}
            className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {renderInline(token.children)}
          </a>
        )
      }
      case 'text':
      default:
        return <span key={index}>{token.value}</span>
    }
  })
}

const headingClasses: Record<number, string> = {
  1: 'text-xl font-black tracking-tight',
  2: 'text-lg font-bold tracking-tight',
  3: 'text-base font-bold',
  4: 'text-sm font-bold',
  5: 'text-sm font-semibold',
  6: 'text-xs font-bold tracking-wide uppercase text-muted',
}

function renderBlock(block: MarkdownBlock, index: number, headingOffset: number): ReactNode {
  switch (block.kind) {
    case 'heading': {
      const level = Math.min(6, Math.max(1, block.level + headingOffset))
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
      return (
        <Tag key={index} className={cn('text-foreground', headingClasses[level])}>
          {renderInline(block.children)}
        </Tag>
      )
    }
    case 'paragraph':
      return (
        <p key={index} className="text-sm leading-relaxed text-foreground">
          {renderInline(block.children)}
        </p>
      )
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag
          key={index}
          className={cn(
            'flex flex-col gap-1 ps-5 text-sm leading-relaxed text-foreground',
            block.ordered ? 'list-decimal' : 'list-disc',
          )}
        >
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item)}</li>
          ))}
        </Tag>
      )
    }
    case 'code':
      return (
        <pre
          key={index}
          className="overflow-x-auto rounded-xl border border-border-subtle bg-surface-muted/60 p-3 font-mono text-xs leading-relaxed text-foreground"
        >
          <code>{block.value}</code>
        </pre>
      )
    case 'quote':
      return (
        <blockquote
          key={index}
          className="border-s-2 border-primary/50 bg-primary/5 ps-3 py-1 text-sm leading-relaxed text-muted"
        >
          {renderInline(block.children)}
        </blockquote>
      )
    case 'hr':
      return <hr key={index} className="border-border-subtle" />
    default:
      return null
  }
}

/**
 * Render Markdown as React nodes. There is no raw HTML path at all, so
 * `<script>` and event-handler attributes are always shown as inert text.
 */
export function MarkdownView({ content, className, headingOffset = 0 }: MarkdownViewProps) {
  const blocks = useMemo(() => parseMarkdown(content), [content])

  return (
    <div
      dir="auto"
      data-testid="markdown-view"
      className={cn('flex flex-col gap-3 break-words text-foreground', className)}
    >
      {blocks.map((block, index) => renderBlock(block, index, headingOffset))}
    </div>
  )
}
