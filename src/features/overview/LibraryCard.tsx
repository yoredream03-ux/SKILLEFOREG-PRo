import { BookMarked, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useI18n } from '@/hooks/useI18n'
import { cn } from '@/lib/utils'

export interface LibraryCardProps {
  readonly savedCount: number
  readonly featuredSaved: number
  readonly totalFeatured: number
  readonly deletedCount: number
  readonly onRestore: () => void
  readonly className?: string
}

export function LibraryCard({
  savedCount,
  featuredSaved,
  totalFeatured,
  deletedCount,
  onRestore,
  className,
}: LibraryCardProps) {
  const { t } = useI18n()

  return (
    <Card className={cn('flex flex-col gap-2 p-5', className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-primary/12 text-primary">
        <BookMarked className="size-5" aria-hidden="true" />
      </span>
      <p className="text-[10px] font-bold tracking-[0.16em] text-muted uppercase">
        {t('overview.library.title')}
      </p>
      <p className="text-3xl font-black tabular-nums text-foreground">{savedCount}</p>
      <p className="text-xs text-muted">{t('overview.library.savedCount', { count: savedCount })}</p>
      <p className="text-[11px] text-muted">
        {t('overview.library.featured', { saved: featuredSaved, total: totalFeatured })}
      </p>

      <div className="mt-auto flex flex-col gap-2 border-t border-border-subtle pt-3">
        <p className="text-[10px] text-muted">{t('overview.library.hint')}</p>
        {deletedCount > 0 ? (
          <Button variant="secondary" size="sm" onClick={onRestore} className="w-full">
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('overview.library.restore')}
          </Button>
        ) : null}
      </div>
    </Card>
  )
}
