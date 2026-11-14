import { Link } from 'react-router-dom'
import { appEnv } from '@/lib/env'
import { cn } from '@/lib/utils'

export interface LogoProps {
  readonly className?: string
  readonly onClick?: () => void
}

export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-lg text-foreground no-underline',
        'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
        className,
      )}
      aria-label={`${appEnv.name} — home`}
    >
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-card"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <path
            d="M7 17V7l10 10V7"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="text-lg font-extrabold tracking-tight">{appEnv.name}</span>
    </Link>
  )
}
