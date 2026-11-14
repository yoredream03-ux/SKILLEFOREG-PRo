import { cn } from '@/lib/utils'

export type ProgressTone = 'primary' | 'secondary' | 'accent' | 'success' | 'warning' | 'danger'

const toneStyles: Record<ProgressTone, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
}

export interface ProgressProps {
  readonly value: number
  readonly max?: number
  readonly label: string
  readonly tone?: ProgressTone
  readonly showValue?: boolean
  readonly className?: string
}

export function Progress({ value, max = 100, label, tone = 'primary', showValue = false, className }: ProgressProps) {
  const safeMax = max > 0 ? max : 100
  const clamped = Math.min(Math.max(value, 0), safeMax)
  const percent = (clamped / safeMax) * 100

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        {showValue ? (
          <span className="text-xs font-semibold tabular-nums text-foreground">
            {Math.round(percent)}%
          </span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className="h-2 w-full overflow-hidden rounded-pill bg-surface-muted"
      >
        <div
          className={cn('h-full rounded-pill transition-[width] duration-700 ease-out', toneStyles[tone])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
