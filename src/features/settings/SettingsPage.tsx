import { Download, HardDrive, Languages, Palette, RotateCcw, Sparkles, Upload } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/hooks/useI18n'
import { useMotion } from '@/hooks/useMotion'
import { useSEO } from '@/hooks/useSEO'
import { useTheme } from '@/hooks/useTheme'
import { downloadTextFile } from '@/lib/download'
import type { Locale, TranslationKey } from '@/lib/i18n'
import type { MotionPreference } from '@/lib/motion/context'
import type { ThemePreference } from '@/lib/theme/context'
import { BUILDER_KEY } from '@/features/builder/builderStore'
import {
  APP_DATA_KEY,
  exportAppData,
  validateAppDataImport,
  type AppDataImportError,
} from '@/store/appData'
import { useAppActions, useAppData } from '@/store/AppDataProvider'

const IMPORT_ERROR_KEYS: Record<AppDataImportError, TranslationKey> = {
  empty: 'settings.data.importErrors.empty',
  json: 'settings.data.importErrors.json',
  version: 'settings.data.importErrors.version',
  shape: 'settings.data.importErrors.shape',
} as const

function readFileText(file: File): Promise<string> {
  if (typeof file.text === 'function') return file.text()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('read-failed'))
    reader.readAsText(file)
  })
}

export function SettingsPage() {
  const { t, locale, setLocale } = useI18n()
  const { theme, setTheme } = useTheme()
  const { motion, setMotion, reduceMotion } = useMotion()
  const { data, savedIds, skills } = useAppData()
  const { replaceData, resetData } = useAppActions()
  const showToast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importing, setImporting] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  useSEO({ title: `${t('settings.eyebrow')} — SkillForge OS`, description: t('settings.subtitle') })

  function handleExport() {
    const date = new Date().toISOString().slice(0, 10)
    const ok = downloadTextFile(
      `skillforge-workspace-${date}.json`,
      exportAppData(data),
      'application/json;charset=utf-8',
    )
    showToast({
      message: ok ? t('settings.data.exportSuccess') : t('settings.data.exportFailed'),
      tone: ok ? 'success' : 'danger',
    })
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Reset immediately so selecting the same file again still fires a change.
    event.target.value = ''
    if (!file) return

    setImporting(true)
    try {
      const result = validateAppDataImport(await readFileText(file))
      if (!result.ok) {
        showToast({
          message: t(IMPORT_ERROR_KEYS[result.reason]),
          tone: 'danger',
        })
        return
      }

      replaceData(result.data)
      showToast({
        message: t('settings.data.importSuccess', {
          saved: result.data.library.saved.length,
          reviews: result.data.reviews.length,
        }),
        tone: 'success',
      })
    } catch {
      showToast({ message: t('settings.data.importErrors.json'), tone: 'danger' })
    } finally {
      setImporting(false)
    }
  }

  function handleReset() {
    resetData()
    try {
      window.localStorage.removeItem(BUILDER_KEY)
    } catch {
      /* private mode: nothing else to clear */
    }
    setResetOpen(false)
    showToast({ message: t('settings.data.resetDone'), tone: 'success' })
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="flex flex-col gap-3">
        <p className="text-[10px] font-bold tracking-[0.2em] text-muted uppercase">
          {t('settings.eyebrow')}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{t('settings.title')}</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted">{t('settings.subtitle')}</p>
          </div>
          <Badge tone="primary" withDot>
            {t('common.localOnly')}
          </Badge>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-5 p-5">
          <div className="flex items-start gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Palette className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('settings.appearance.title')}</h2>
              <p className="text-[11px] text-muted">{t('settings.appearance.subtitle')}</p>
            </div>
          </div>

          <Select
            label={t('settings.theme.label')}
            value={theme}
            onChange={(event) => setTheme(event.target.value as ThemePreference)}
            hint={t('settings.theme.hint')}
            options={[
              { value: 'dark', label: t('settings.theme.dark') },
              { value: 'light', label: t('settings.theme.light') },
              { value: 'system', label: t('settings.theme.system') },
            ]}
          />

          <Select
            label={t('settings.language.label')}
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
            hint={t('settings.language.hint')}
            options={[
              { value: 'en', label: t('settings.language.en') },
              { value: 'ar', label: t('settings.language.ar') },
            ]}
          />

          <div className="flex flex-col gap-2">
            <Select
              label={t('settings.motion.label')}
              value={motion}
              onChange={(event) => setMotion(event.target.value as MotionPreference)}
              hint={t('settings.motion.hint')}
              options={[
                { value: 'system', label: t('settings.motion.system') },
                { value: 'reduce', label: t('settings.motion.reduce') },
              ]}
            />
            <Badge tone={reduceMotion ? 'success' : 'neutral'} className="w-fit">
              {reduceMotion
                ? t('settings.motion.effectiveReduce')
                : t('settings.motion.effectiveFull')}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-muted">
            <Languages className="size-3.5" aria-hidden="true" />
            <span>
              {t('settings.language.en')} · {t('settings.language.ar')}
            </span>
          </div>
        </Card>

        <Card className="flex flex-col gap-4 p-5">
          <div className="flex items-start gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-secondary/10 text-secondary">
              <HardDrive className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-foreground">{t('settings.data.title')}</h2>
              <p className="text-[11px] text-muted">{t('settings.data.subtitle')}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface-muted/30 p-3">
            <Button variant="secondary" size="sm" onClick={handleExport} className="w-fit">
              <Download className="size-4" aria-hidden="true" />
              {t('settings.data.export')}
            </Button>
            <p className="text-[10px] leading-relaxed text-muted">{t('settings.data.exportHint')}</p>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface-muted/30 p-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label={t('settings.data.importLabel')}
              onChange={handleImport}
            />
            <Button
              variant="secondary"
              size="sm"
              isLoading={importing}
              onClick={() => fileInputRef.current?.click()}
              className="w-fit"
            >
              <Upload className="size-4" aria-hidden="true" />
              {t('settings.data.import')}
            </Button>
            <p className="text-[10px] leading-relaxed text-muted">{t('settings.data.importHint')}</p>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3">
            <Button variant="danger" size="sm" onClick={() => setResetOpen(true)} className="w-fit">
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('settings.data.reset')}
            </Button>
            <p className="text-[10px] leading-relaxed text-muted">{t('settings.data.resetHint')}</p>
          </div>
        </Card>
      </div>

      <Card className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-bold text-foreground">{t('settings.storage.title')}</h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="neutral">
            {t('analytics.metric.saved')}: {skills.filter((skill) => savedIds.has(skill.id)).length}
          </Badge>
          <Badge tone="neutral">
            {t('community.reviews.title')}: {data.reviews.length}
          </Badge>
          <Badge tone="neutral">
            {t('analytics.metric.published')}: {data.localSkills.length}
          </Badge>
        </div>
        <p className="text-[11px] leading-relaxed text-muted">
          {t('settings.storage.body', { key: APP_DATA_KEY })}
        </p>
        <p className="border-t border-border-subtle pt-3 text-[10px] text-muted">
          {t('settings.localNote')}
        </p>
      </Card>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('settings.data.resetTitle')}
        description={t('settings.data.resetBody')}
        size="sm"
        closeLabel={t('common.close')}
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setResetOpen(false)}>
              {t('settings.data.resetCancel')}
            </Button>
            <Button variant="danger" size="sm" onClick={handleReset}>
              {t('settings.data.resetConfirm')}
            </Button>
          </>
        }
      >
        <p className="text-sm text-muted">{t('settings.data.resetHint')}</p>
      </Modal>
    </div>
  )
}
