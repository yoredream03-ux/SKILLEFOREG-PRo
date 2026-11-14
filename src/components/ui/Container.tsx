import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** Centers content and applies consistent page gutters. */
export function Container({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('container-page', className)} {...props} />
}
