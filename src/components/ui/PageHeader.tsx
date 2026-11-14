import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { cn } from '@/lib/utils'

export interface PageHeaderProps {
  readonly eyebrow?: string
  readonly title: string
  readonly lead?: string
  readonly children?: ReactNode
  readonly className?: string
}

export function PageHeader({ eyebrow, title, lead, children, className }: PageHeaderProps) {
  return (
    <section className={cn('border-b border-border-subtle bg-surface', className)}>
      <Container className="flex flex-col gap-4 py-12 sm:py-16">
        {eyebrow ? (
          <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
        ) : null}
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {lead ? <p className="max-w-2xl text-base text-muted sm:text-lg">{lead}</p> : null}
        {children}
      </Container>
    </section>
  )
}
