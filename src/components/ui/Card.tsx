import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export interface CardProps extends ComponentProps<'div'> {
  /** Adds a hover lift and stronger elevation. */
  readonly interactive?: boolean
}

export function Card({ className, interactive = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-card border border-border-subtle bg-surface p-6 shadow-card',
        interactive && 'motion-lift-lg hover:shadow-card-hover',
        className,
      )}
      {...props}
    />
  )
}
