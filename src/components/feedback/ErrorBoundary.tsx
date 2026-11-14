import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useI18n } from '@/hooks/useI18n'

interface ErrorFallbackProps {
  readonly title: string
  readonly body: string
  readonly actionLabel: string
  readonly onAction: () => void
  readonly secondary?: { readonly label: string; readonly to: string }
}

export function ErrorFallback({ title, body, actionLabel, onAction, secondary }: ErrorFallbackProps) {
  return (
    <div className="container-page flex min-h-[60dvh] flex-col items-center justify-center gap-4 py-16 text-center">
      <p className="text-6xl font-black tracking-tight text-primary">!</p>
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="max-w-md text-muted">{body}</p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={onAction}>{actionLabel}</Button>
        {secondary ? (
          <Link
            to={secondary.to}
            className="rounded-pill px-4 py-2 text-sm font-semibold text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {secondary.label}
          </Link>
        ) : null}
      </div>
    </div>
  )
}

/** Localised fallback used by the router and by the render-error boundary. */
export function RouteErrorFallback() {
  const { t } = useI18n()

  return (
    <ErrorFallback
      title={t('common.errorTitle')}
      body={t('common.errorBody')}
      actionLabel={t('common.reload')}
      onAction={() => window.location.reload()}
      secondary={{ label: t('common.backHome'), to: '/' }}
    />
  )
}

interface ErrorBoundaryState {
  readonly hasError: boolean
}

/** Catches unexpected render errors so the user never sees a blank screen. */
export class ErrorBoundary extends Component<{ readonly children: ReactNode }, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Replace with a real error-reporting service in production.
    console.error('Unhandled render error', error, info.componentStack)
  }

  override render() {
    if (this.state.hasError) {
      return <RouteErrorFallback />
    }

    return this.props.children
  }
}
