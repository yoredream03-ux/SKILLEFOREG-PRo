import { AlertTriangle, Download, RefreshCw, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { useI18n } from '@/hooks/useI18n'
import { downloadTextFile } from '@/lib/download'
import { exportAppData } from '@/store/appData'
import { useAppActions, useAppData } from '@/store/AppDataProvider'

/**
 * Global storage status. A failed workspace write or an unreadable stored
 * payload must be visible from every route, not only from Settings or Builder.
 */
export function StorageBanner() {
  const { t } = useI18n()
  const { data, loadStatus, recoveryRaw, saveStatus } = useAppData()
  const { dismissLoadWarning, retrySave } = useAppActions()
  const showToast = useToast()

  const hasRecovery =
    (loadStatus === 'corrupt' || loadStatus === 'version') && Boolean(recoveryRaw)
  const saveFailed = saveStatus === 'error'

  if (!hasRecovery && !saveFailed) return null

  function handleRetry() {
    showToast(
      retrySave()
        ? { message: t('storage.retrySuccess'), tone: 'success' }
        : { message: t('storage.retryFailed'), tone: 'danger' },
    )
  }

  function handleExportCurrent() {
    const ok = downloadTextFile(
      `skillforge-workspace-recovery-${new Date().toISOString().slice(0, 10)}.json`,
      exportAppData(data),
      'application/json;charset=utf-8',
    )
    showToast(
      ok
        ? { message: t('settings.data.exportSuccess'), tone: 'success' }
        : { message: t('storage.exportFailed'), tone: 'danger' },
    )
  }

  function handleExportRecovery() {
    if (!recoveryRaw) return
    const ok = downloadTextFile(
      `skillforge-recovery-${new Date().toISOString().slice(0, 10)}.json`,
      recoveryRaw,
      'application/json;charset=utf-8',
    )
    showToast(
      ok
        ? { message: t('settings.data.exportSuccess'), tone: 'success' }
        : { message: t('storage.exportFailed'), tone: 'danger' },
    )
  }

  return (
    <div className="flex flex-col gap-2 px-4 pt-3 sm:px-6 lg:px-8">
      {saveFailed ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-danger/40 bg-danger/10 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-foreground">{t('storage.saveErrorTitle')}</p>
              <p className="text-[11px] leading-relaxed text-muted">
                {t('storage.saveErrorBody')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button variant="secondary" size="sm" onClick={handleExportCurrent}>
              <Download className="size-4" aria-hidden="true" />
              {t('storage.exportCurrent')}
            </Button>
            <Button size="sm" onClick={handleRetry}>
              <RefreshCw className="size-4" aria-hidden="true" />
              {t('storage.retry')}
            </Button>
          </div>
        </div>
      ) : null}

      {hasRecovery ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/10 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-foreground">{t('storage.recoveryTitle')}</p>
              <p className="text-[11px] leading-relaxed text-muted">
                {t('storage.recoveryBody')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button variant="secondary" size="sm" onClick={handleExportRecovery}>
              <Download className="size-4" aria-hidden="true" />
              {t('storage.recoveryExport')}
            </Button>
            <Button variant="ghost" size="sm" onClick={dismissLoadWarning}>
              {t('storage.recoveryDismiss')}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
