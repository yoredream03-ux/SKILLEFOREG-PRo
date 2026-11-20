import { Eye, FileText, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { MarkdownView } from '@/components/ui/MarkdownView'
import { useI18n } from '@/hooks/useI18n'
import { formatDateShort } from '@/lib/i18n'
import { categoryMeta, levelKeys } from '@/lib/taxonomy'
import type { BuilderFile, BuilderSkill } from './builderStore'

export interface PreviewPanelProps {
  readonly skill: BuilderSkill | null
  readonly file: BuilderFile | null
}

export function PreviewPanel({ skill, file }: PreviewPanelProps) {
  const { t, locale } = useI18n()

  if (!skill || !file) {
    return (
      <div className="flex flex-col gap-3 rounded-card border border-border-subtle bg-surface p-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Eye className="size-4" aria-hidden="true" />
          {t('builder.preview.title')}
        </h2>
        <EmptyState
          icon={FileText}
          title={t('builder.preview.empty')}
          description={t('builder.preview.emptyBody')}
        />
      </div>
    )
  }

  const category = categoryMeta[skill.meta.category]
  const name = skill.meta.name[locale] || skill.meta.name.en
  const updated = skill.updatedAt.slice(0, 10)

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-card border border-border-subtle bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
          <Eye className="size-4" aria-hidden="true" />
          {t('builder.preview.title')}
        </h2>
        <Badge tone="neutral">{t('builder.preview.file', { name: file.name })}</Badge>
      </div>

      <div className="max-h-[32rem] overflow-y-auto rounded-xl border border-border-subtle bg-surface-muted/25 p-4">
        <MarkdownView content={file.content} headingOffset={1} />
      </div>

      <section className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface-muted/40 p-3">
        <h3 className="text-xs font-bold tracking-wide text-muted uppercase">
          {t('builder.preview.summary')}
        </h3>
        <p className="text-base font-bold text-foreground">{name}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className={category.chip}>{t(category.labelKey)}</Badge>
          <Badge tone="neutral">{t(levelKeys[skill.meta.level])}</Badge>
          <Badge tone="neutral">v{skill.meta.version || '0.1.0'}</Badge>
          <span className="text-[10px] text-muted">
            {t('builder.preview.updated', { date: formatDateShort(locale, updated) })}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Tag className="size-3.5 text-muted" aria-hidden="true" />
          {skill.meta.tags.length > 0 ? (
            skill.meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-pill bg-surface px-2 py-0.5 text-[10px] font-semibold text-muted"
              >
                #{tag}
              </span>
            ))
          ) : (
            <span className="text-[10px] text-muted">{t('builder.preview.noTags')}</span>
          )}
        </div>
      </section>

      <p className="text-[10px] leading-relaxed text-muted">{t('builder.preview.markdownNote')}</p>
    </div>
  )
}
