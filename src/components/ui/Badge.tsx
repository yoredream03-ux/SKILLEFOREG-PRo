import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger'

const toneStyles: Record<BadgeTone, string> = {
  neutral: 'bg-surface-muted text-muted',
  primary: 'bg-primary/12 text-primary',
  success: 'bg-success/12 text-success',
  warning: 'bg-amber-500/12 text-amber-700 dark:text-amber-400',
  danger: 'bg-danger/12 text-danger',
}

export interface BadgeProps extends ComponentProps<'span'> {
  readonly tone?: BadgeTone
  readonly withDot?: boolean
}

export function Badge({ tone = 'neutral', withDot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold',
        toneStyles[tone],
        className,
      )}
      {...props}
    >
      {withDot ? <span className="size-1.5 rounded-pill bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
