import { Star } from 'lucide-react'
import { useId, useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

export interface StarRatingProps {
  readonly value: number
  /** Omit for read-only display. */
  readonly onChange?: (value: number) => void
  /** Accessible group name, e.g. "Skill rating". */
  readonly label: string
  readonly size?: 'sm' | 'md'
  readonly className?: string
}

/** 1–5 star rating. Interactive mode exposes a keyboard-operable radiogroup. */
export function StarRating({ value, onChange, label, size = 'sm', className }: StarRatingProps) {
  const id = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  const starSize = size === 'sm' ? 'size-4' : 'size-5'
  const rounded = Math.round(value)

  if (!onChange) {
    return (
      <div
        role="img"
        aria-label={`${label}: ${value} / 5`}
        className={cn('inline-flex items-center gap-0.5', className)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            aria-hidden="true"
            className={cn(
              starSize,
              star <= rounded ? 'fill-warning text-warning' : 'fill-transparent text-muted/50',
            )}
          />
        ))}
      </div>
    )
  }

  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex items-center gap-1', className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        return (
          <button
            key={star}
            ref={(node) => {
              refs.current[star - 1] = node
            }}
            type="button"
            role="radio"
            id={`${id}-${star}`}
            aria-checked={star === rounded}
            aria-label={`${label} ${star}`}
            tabIndex={star === (rounded === 0 ? 1 : rounded) ? 0 : -1}
            onClick={() => onChange(star)}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
              const direction =
                event.currentTarget.closest<HTMLElement>('[dir]')?.getAttribute('dir') ??
                window.getComputedStyle(event.currentTarget).direction
              const rtl = direction === 'rtl'
              let next = star

              switch (event.key) {
                case 'ArrowRight':
                  next = rtl ? Math.max(star - 1, 1) : Math.min(star + 1, 5)
                  break
                case 'ArrowLeft':
                  next = rtl ? Math.min(star + 1, 5) : Math.max(star - 1, 1)
                  break
                case 'ArrowUp':
                  next = Math.min(star + 1, 5)
                  break
                case 'ArrowDown':
                  next = Math.max(star - 1, 1)
                  break
                case 'Home':
                  next = 1
                  break
                case 'End':
                  next = 5
                  break
                default:
                  return
              }

              event.preventDefault()
              onChange(next)
              refs.current[next - 1]?.focus()
            }}
            className="motion-pop rounded-md p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Star
              aria-hidden="true"
              className={cn(
                starSize,
                star <= rounded ? 'fill-warning text-warning' : 'fill-transparent text-muted/50',
              )}
            />
          </button>
        )
      })}
      <span className="sr-only" aria-live="polite">
        {label}: {rounded} / 5
      </span>
    </div>
  )
}
