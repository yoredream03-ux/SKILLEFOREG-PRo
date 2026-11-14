import { Inbox } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { useI18n } from '@/hooks/useI18n'
import { formatTime } from '@/lib/i18n'
import {
  activityLabelKeys,
  statusLabelKeys,
  type ActivityEvent,
  type ActivityStatus,
} from '@/services/dashboard'

const statusTones: Record<ActivityStatus, BadgeTone> = {
  success: 'success',
  pending: 'warning',
  failed: 'danger',
}

export function ActivityList({ events }: { events: readonly ActivityEvent[] }) {
  const { t, locale } = useI18n()

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="text-base font-bold">{t('dashboard.activity.title')}</h3>
        <p className="mt-1 text-xs text-muted">{t('dashboard.activity.lead')}</p>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-subtle px-4 py-10 text-center">
          <Inbox className="size-6 text-muted" aria-hidden="true" />
          <p className="text-sm text-muted">{t('dashboard.activity.empty')}</p>
        </div>
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[22rem] text-sm">
            <caption className="sr-only">{t('dashboard.activity.title')}</caption>
            <thead>
              <tr className="text-xs tracking-wide text-muted uppercase">
                <th scope="col" className="px-1 py-2 text-start font-semibold">
                  {t('dashboard.table.event')}
                </th>
                <th scope="col" className="px-1 py-2 text-start font-semibold">
                  {t('dashboard.table.time')}
                </th>
                <th scope="col" className="px-1 py-2 text-end font-semibold">
                  {t('dashboard.table.status')}
                </th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id} className="border-t border-border-subtle">
                  <td className="px-1 py-3 font-medium">{t(activityLabelKeys[event.kind])}</td>
                  <td className="px-1 py-3 text-muted tabular-nums">
                    {formatTime(locale, event.occurredAt)}
                  </td>
                  <td className="px-1 py-3 text-end">
                    <Badge tone={statusTones[event.status]} withDot>
                      {t(statusLabelKeys[event.status])}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
