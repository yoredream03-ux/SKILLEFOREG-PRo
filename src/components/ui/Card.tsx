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
        interactive &&
          'transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-card-hover motion-reduce:hover:translate-y-0',
        className,
      )}
      {...props}
    />
  )
}
