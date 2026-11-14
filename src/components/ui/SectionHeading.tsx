import { cn } from '@/lib/utils'

export interface SectionHeadingProps {
  readonly eyebrow?: string
  readonly title: string
  readonly lead?: string
  readonly titleId?: string
  readonly align?: 'start' | 'center'
  readonly className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  titleId,
  align = 'start',
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'flex max-w-3xl flex-col gap-3',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      ) : null}
      <h2 id={titleId} className="text-3xl font-bold sm:text-4xl">
        {title}
      </h2>
      {lead ? <p className="text-base text-muted sm:text-lg">{lead}</p> : null}
    </div>
  )
}
