import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Lock,
  MoreHorizontal,
  Pencil,
  Save,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Dropdown } from '@/components/ui/Dropdown'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Tabs } from '@/components/ui/Tabs'
import { Textarea } from '@/components/ui/Textarea'
import { useI18n } from '@/hooks/useI18n'
import { categoryMeta, categoryOrder, levelKeys } from '@/lib/taxonomy'
import type { CategoryId, SkillLevel } from '@/types/domain'
import {
  SKILL_FILE,
  slugify,
  type BuilderFile,
  type BuilderMeta,
  type BuilderSkill,
} from './builderStore'

export interface EditorPanelProps {
  readonly skill: BuilderSkill | null
  readonly file: BuilderFile | null
  readonly published: boolean
  readonly dirty: boolean
  readonly canSave: boolean
  readonly onSave: () => void
  readonly onChangeContent: (content: string) => void
  readonly onUpdateMeta: (patch: Partial<BuilderMeta>) => void
  readonly onRenameFile: () => void
  readonly onDuplicateFile: () => void
  readonly onDeleteFile: () => void
  readonly onExportMarkdown: () => void
}

function splitList(value: string): string[] {
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
}

function DetailsForm({
  skill,
  onUpdateMeta,
}: {
  readonly skill: BuilderSkill
  readonly onUpdateMeta: (patch: Partial<BuilderMeta>) => void
}) {
  const { t } = useI18n()
  const [slug, setSlug] = useState(skill.meta.slug)
  const [tags, setTags] = useState(skill.meta.tags.join(', '))
  const [compatibility, setCompatibility] = useState(skill.meta.compatibility.join(', '))
  const nameError = skill.meta.name.en.trim().length < 2

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t('builder.details.nameEn')}
          value={skill.meta.name.en}
          onChange={(event) =>
            onUpdateMeta({ name: { ...skill.meta.name, en: event.target.value } })
          }
          error={nameError ? t('builder.details.nameError') : undefined}
          maxLength={80}
        />
        <Input
          label={t('builder.details.nameAr')}
          value={skill.meta.name.ar}
          onChange={(event) =>
            onUpdateMeta({ name: { ...skill.meta.name, ar: event.target.value } })
          }
          maxLength={80}
          dir="rtl"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t('builder.details.taglineEn')}
          value={skill.meta.tagline.en}
          onChange={(event) =>
            onUpdateMeta({ tagline: { ...skill.meta.tagline, en: event.target.value } })
          }
          maxLength={160}
        />
        <Input
          label={t('builder.details.taglineAr')}
          value={skill.meta.tagline.ar}
          onChange={(event) =>
            onUpdateMeta({ tagline: { ...skill.meta.tagline, ar: event.target.value } })
          }
          maxLength={160}
          dir="rtl"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Textarea
          label={t('builder.details.descriptionEn')}
          value={skill.meta.description.en}
          onChange={(event) =>
            onUpdateMeta({ description: { ...skill.meta.description, en: event.target.value } })
          }
          maxLength={800}
          rows={3}
        />
        <Textarea
          label={t('builder.details.descriptionAr')}
          value={skill.meta.description.ar}
          onChange={(event) =>
            onUpdateMeta({ description: { ...skill.meta.description, ar: event.target.value } })
          }
          maxLength={800}
          rows={3}
          dir="rtl"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Select
          label={t('builder.details.category')}
          value={skill.meta.category}
          onChange={(event) => onUpdateMeta({ category: event.target.value as CategoryId })}
          options={categoryOrder.map((id) => ({
            value: id,
            label: t(categoryMeta[id].labelKey),
          }))}
        />
        <Select
          label={t('builder.details.level')}
          value={skill.meta.level}
          onChange={(event) => onUpdateMeta({ level: event.target.value as SkillLevel })}
          options={(Object.keys(levelKeys) as SkillLevel[]).map((id) => ({
            value: id,
            label: t(levelKeys[id]),
          }))}
        />
        <Input
          label={t('builder.details.version')}
          value={skill.meta.version}
          onChange={(event) => onUpdateMeta({ version: event.target.value })}
          maxLength={20}
        />
      </div>

      <Input
        label={t('builder.details.slug')}
        value={slug}
        onChange={(event) => {
          setSlug(event.target.value)
          onUpdateMeta({ slug: event.target.value })
        }}
        onBlur={() => {
          const normalized = slugify(slug)
          setSlug(normalized)
          onUpdateMeta({ slug: normalized })
        }}
        hint={t('builder.details.slugHint')}
        maxLength={48}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t('builder.details.tags')}
          value={tags}
          onChange={(event) => {
            setTags(event.target.value)
            onUpdateMeta({ tags: splitList(event.target.value) })
          }}
          hint={t('builder.details.tagsHint')}
        />
        <Input
          label={t('builder.details.compatibility')}
          value={compatibility}
          onChange={(event) => {
            setCompatibility(event.target.value)
            onUpdateMeta({ compatibility: splitList(event.target.value) })
          }}
          hint={t('builder.details.compatibilityHint')}
        />
      </div>

      <p className="rounded-xl border border-border-subtle bg-surface-muted/50 p-3 text-[11px] text-muted">
        {t('builder.details.localNote')}
      </p>
    </div>
  )
}

export function EditorPanel({
  skill,
  file,
  published,
  dirty,
  canSave,
  onSave,
  onChangeContent,
  onUpdateMeta,
  onRenameFile,
  onDuplicateFile,
  onDeleteFile,
  onExportMarkdown,
}: EditorPanelProps) {
  const { t } = useI18n()
  const [tab, setTab] = useState<'content' | 'details'>('content')
  const [query, setQuery] = useState('')
  const [matchIndex, setMatchIndex] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const gutterRef = useRef<HTMLDivElement>(null)

  const content = file?.content ?? ''
  const lines = useMemo(() => content.split('\n').length, [content])
  const matches = useMemo(() => {
    if (!query.trim()) return []
    const haystack = content.toLowerCase()
    const needle = query.toLowerCase()
    const positions: number[] = []
    let from = 0
    while (from <= haystack.length - needle.length) {
      const at = haystack.indexOf(needle, from)
      if (at === -1) break
      positions.push(at)
      from = at + Math.max(1, needle.length)
    }
    return positions
  }, [content, query])

  useEffect(() => {
    setMatchIndex(0)
  }, [file?.id, query])

  const safeMatchIndex = matches.length === 0 ? 0 : Math.min(matchIndex, matches.length - 1)

  function jumpMatch(delta: number) {
    if (matches.length === 0 || !textareaRef.current) return
    const next = (safeMatchIndex + delta + matches.length) % matches.length
    setMatchIndex(next)
    const area = textareaRef.current
    const start = matches[next]
    area.focus()
    area.setSelectionRange(start, start + query.length)
  }

  if (!skill || !file) {
    return (
      <div className="flex flex-col gap-3 rounded-card border border-border-subtle bg-surface p-4">
        <h2 className="text-sm font-bold text-foreground">{t('builder.editor.title')}</h2>
        <EmptyState
          icon={FileText}
          title={t('builder.editor.empty')}
          description={t('builder.editor.emptyBody')}
        />
      </div>
    )
  }

  const status = !published ? (
    <Badge tone="warning" withDot>
      {t('builder.editor.draft')}
    </Badge>
  ) : dirty ? (
    <Badge tone="warning" withDot>
      {t('builder.editor.dirty')}
    </Badge>
  ) : (
    <Badge tone="success" withDot>
      {t('builder.editor.saved')}
    </Badge>
  )

  const fileActions = [
    {
      label: t('builder.editor.renameFile'),
      icon: Pencil,
      onClick: onRenameFile,
    },
    {
      label: t('builder.editor.duplicateFile'),
      icon: Copy,
      onClick: onDuplicateFile,
    },
    ...(file.name === SKILL_FILE
      ? []
      : [
          {
            label: t('builder.editor.deleteFile'),
            icon: Trash2,
            onClick: onDeleteFile,
          },
        ]),
    {
      label: t('builder.editor.exportMarkdown'),
      icon: Download,
      onClick: onExportMarkdown,
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-card border border-border-subtle bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-sm font-bold text-foreground">{t('builder.editor.title')}</h2>
          <span className="flex min-w-0 items-center gap-1.5 rounded-lg bg-surface-muted px-2 py-1 text-xs font-semibold text-foreground">
            <FileText className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{file.name}</span>
            {file.name === SKILL_FILE ? (
              <Lock className="size-3 shrink-0 text-muted" aria-hidden="true" />
            ) : null}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {status}
          <Button size="sm" onClick={onSave} disabled={!canSave}>
            <Save className="size-4" aria-hidden="true" />
            {t('builder.editor.save')}
          </Button>
          <Dropdown
            label={t('builder.editor.actions', { name: file.name })}
            trigger={<MoreHorizontal className="size-4" aria-hidden="true" />}
            items={fileActions}
          />
        </div>
      </div>

      <Tabs
        items={[
          { id: 'content', label: t('builder.editor.tabs.content') },
          { id: 'details', label: t('builder.editor.tabs.details') },
        ]}
        value={tab}
        onChange={(id) => setTab(id as 'content' | 'details')}
        label={t('builder.editor.tabs.label')}
      >
        {tab === 'content' ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-2">
              <Input
                label={t('builder.editor.search')}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('builder.editor.searchPlaceholder')}
                containerClassName="flex-1 min-w-40"
                autoComplete="off"
              />
              <div className="flex items-center gap-1">
                <Badge tone="neutral" className="tabular-nums">
                  {query.trim()
                    ? matches.length === 0
                      ? t('builder.editor.noMatches')
                      : t('builder.editor.matchCount', {
                          current: safeMatchIndex + 1,
                          count: matches.length,
                        })
                    : t('builder.editor.lineCount', { count: lines })}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => jumpMatch(-1)}
                  disabled={matches.length === 0}
                  aria-label={t('builder.editor.previous')}
                >
                  <ChevronUp className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => jumpMatch(1)}
                  disabled={matches.length === 0}
                  aria-label={t('builder.editor.next')}
                >
                  <ChevronDown className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="flex overflow-hidden rounded-xl border border-border-subtle bg-surface-muted/30">
              <div
                ref={gutterRef}
                aria-hidden="true"
                className="h-[26rem] w-14 shrink-0 overflow-hidden border-e border-border-subtle bg-surface-muted/60 py-3 text-end font-mono text-[12px] leading-5 text-muted select-none"
              >
                {Array.from({ length: lines }, (_, index) => (
                  <div key={index} className="pe-2 tabular-nums">
                    {index + 1}
                  </div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                aria-label={t('builder.editor.contentLabel')}
                value={content}
                onChange={(event) => onChangeContent(event.target.value)}
                onScroll={(event) => {
                  if (gutterRef.current) {
                    gutterRef.current.scrollTop = event.currentTarget.scrollTop
                  }
                }}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
                    event.preventDefault()
                    onSave()
                  }
                }}
                wrap="off"
                spellCheck={false}
                dir="ltr"
                placeholder={t('builder.editor.placeholder')}
                className="h-[26rem] min-w-0 flex-1 resize-y overflow-auto bg-transparent p-3 font-mono text-[12px] leading-5 text-foreground outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
              />
            </div>

            <p className="text-[10px] text-muted">
              {file.name === SKILL_FILE
                ? t('builder.explorer.protected')
                : t('builder.editor.lineCount', { count: lines })}
            </p>
          </div>
        ) : (
          <DetailsForm key={skill.id} skill={skill} onUpdateMeta={onUpdateMeta} />
        )}
      </Tabs>
    </div>
  )
}
