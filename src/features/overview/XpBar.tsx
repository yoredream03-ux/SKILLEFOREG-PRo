import { rankInfo, type RankProgress } from '@/lib/rank'
import { cn } from '@/lib/utils'

export interface XpBarProps {
  readonly progress: RankProgress
  readonly label: string
  readonly caption: string
  readonly className?: string
}

export function XpBar({ progress, label, caption, className }: XpBarProps) {
  const percent = Math.round(progress.percent)
  const info = rankInfo(progress.rank)

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-muted">{label}</span>
        <span className="text-xs font-bold tabular-nums text-foreground">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-2.5 w-full overflow-hidden rounded-pill border border-border-subtle bg-surface-muted"
      >
        <div
          className={cn('h-full rounded-pill transition-[width] duration-700 ease-out', info.bar)}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-[11px] font-medium text-muted">{caption}</p>
    </div>
  )
}
