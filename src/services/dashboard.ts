import type { TranslationKey } from '@/lib/i18n'

export type RangeKey = '7d' | '30d' | '90d'

export type MetricFormat = 'currency' | 'number' | 'percent'

export interface Metric {
  readonly id: string
  readonly labelKey: TranslationKey
  readonly value: number
  readonly format: MetricFormat
  /** Percentage change versus the previous period. */
  readonly delta: number
}

export type ActivityKind = 'signup' | 'payment' | 'deploy' | 'invite' | 'export'
export type ActivityStatus = 'success' | 'pending' | 'failed'

export interface ActivityEvent {
  readonly id: string
  readonly kind: ActivityKind
  readonly status: ActivityStatus
  readonly occurredAt: Date
}

export interface ChartPoint {
  /** ISO date (YYYY-MM-DD). */
  readonly date: string
  readonly value: number
}

export interface DashboardData {
  readonly range: RangeKey
  readonly metrics: readonly Metric[]
  readonly chart: readonly ChartPoint[]
  readonly activity: readonly ActivityEvent[]
  readonly generatedAt: Date
}

export const activityLabelKeys: Record<ActivityKind, TranslationKey> = {
  signup: 'activity.signup',
  payment: 'activity.payment',
  deploy: 'activity.deploy',
  invite: 'activity.invite',
  export: 'activity.export',
}

export const statusLabelKeys: Record<ActivityStatus, TranslationKey> = {
  success: 'status.success',
  pending: 'status.pending',
  failed: 'status.failed',
}

const METRIC_VALUES: Record<RangeKey, Readonly<Record<string, number>>> = {
  '7d': { revenue: 18420, activeUsers: 2314, conversion: 0.038, uptime: 0.9994 },
  '30d': { revenue: 74210, activeUsers: 8127, conversion: 0.041, uptime: 0.9991 },
  '90d': { revenue: 214880, activeUsers: 18940, conversion: 0.036, uptime: 0.9988 },
}

const CHART_SERIES: Record<RangeKey, readonly number[]> = {
  '7d': [420, 610, 540, 780, 690, 880, 920],
  '30d': [360, 540, 470, 700, 610, 800, 850],
  '90d': [310, 480, 430, 640, 560, 720, 780],
}

function startOfToday(): Date {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return start
}

function buildChart(range: RangeKey): ChartPoint[] {
  const start = startOfToday()
  return CHART_SERIES[range].map((value, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() - (6 - index))
    return { date: date.toISOString().slice(0, 10), value }
  })
}

function buildActivity(): ActivityEvent[] {
  const now = Date.now()
  const minute = 60_000
  return [
    { id: 'evt-1', kind: 'signup', status: 'success', occurredAt: new Date(now - 4 * minute) },
    { id: 'evt-2', kind: 'payment', status: 'success', occurredAt: new Date(now - 23 * minute) },
    { id: 'evt-3', kind: 'deploy', status: 'pending', occurredAt: new Date(now - 58 * minute) },
    { id: 'evt-4', kind: 'invite', status: 'failed', occurredAt: new Date(now - 96 * minute) },
    { id: 'evt-5', kind: 'export', status: 'success', occurredAt: new Date(now - 150 * minute) },
  ]
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort)
      resolve()
    }, ms)

    function handleAbort() {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }

    signal?.addEventListener('abort', handleAbort, { once: true })
  })
}

/**
 * Mock dashboard endpoint. Swap the body for `request<DashboardData>('/api/dashboard')`
 * when a real backend exists — the hook and UI stay unchanged.
 */
export async function fetchDashboard(range: RangeKey, signal?: AbortSignal): Promise<DashboardData> {
  await delay(480, signal)

  const values = METRIC_VALUES[range]
  const metrics: Metric[] = [
    { id: 'revenue', labelKey: 'dashboard.metric.revenue', value: values.revenue, format: 'currency', delta: 12.4 },
    { id: 'users', labelKey: 'dashboard.metric.activeUsers', value: values.activeUsers, format: 'number', delta: 8.2 },
    { id: 'conversion', labelKey: 'dashboard.metric.conversion', value: values.conversion, format: 'percent', delta: -1.3 },
    { id: 'uptime', labelKey: 'dashboard.metric.uptime', value: values.uptime, format: 'percent', delta: 0.1 },
  ]

  return {
    range,
    metrics,
    chart: buildChart(range),
    activity: buildActivity(),
    generatedAt: new Date(),
  }
}
