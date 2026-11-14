import { useCallback, useEffect, useState } from 'react'
import { fetchDashboard, type DashboardData, type RangeKey } from '@/services/dashboard'

export type DashboardStatus = 'loading' | 'refreshing' | 'success' | 'error'

interface DashboardState {
  readonly status: DashboardStatus
  readonly data: DashboardData | null
  readonly error: string | null
}

/**
 * Loads dashboard data, cancels in-flight requests when the range changes,
 * and keeps the previous snapshot visible while refreshing.
 */
export function useDashboard() {
  const [range, setRange] = useState<RangeKey>('7d')
  const [reloadToken, setReloadToken] = useState(0)
  const [state, setState] = useState<DashboardState>({ status: 'loading', data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()

    setState((previous) => ({
      status: previous.data ? 'refreshing' : 'loading',
      data: previous.data,
      error: null,
    }))

    fetchDashboard(range, controller.signal)
      .then((data) => {
        setState({ status: 'success', data, error: null })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({
          status: 'error',
          data: null,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      })

    return () => controller.abort()
  }, [range, reloadToken])

  const refresh = useCallback(() => {
    setReloadToken((token) => token + 1)
  }, [])

  return { ...state, range, setRange, refresh }
}
