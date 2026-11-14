import { cn } from '@/lib/utils'

/** Placeholder block used while content loads. Purely decorative. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-surface-muted', className)} />
}
