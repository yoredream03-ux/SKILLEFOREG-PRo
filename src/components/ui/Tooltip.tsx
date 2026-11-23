import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface TooltipProps {
  /** Visual hint only — the trigger must still carry its own accessible name. */
  readonly content: string
  readonly children: ReactNode
  readonly side?: 'top' | 'bottom'
  readonly className?: string
}

export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 w-max max-w-56 -translate-x-1/2 rounded-lg border border-border-subtle bg-surface-raised px-2.5 py-1.5 text-center text-xs leading-snug font-medium text-foreground shadow-card',
          'opacity-0 transition-opacity duration-150 group-focus-within/tooltip:opacity-100 group-hover/tooltip:opacity-100',
          side === 'top' ? 'bottom-[calc(100%+0.5rem)]' : 'top-[calc(100%+0.5rem)]',
        )}
      >
        {content}
      </span>
    </span>
  )
}
