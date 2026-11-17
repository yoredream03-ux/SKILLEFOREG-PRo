import { useEffect, useState } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/**
 * Animate a number from 0 to `target` with an ease-out curve.
 * Honours `prefers-reduced-motion` and degrades gracefully without rAF.
 */
export function useCountUp(target: number, duration = 900): number {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (reduceMotion || typeof window.requestAnimationFrame !== 'function') {
      setValue(target)
      return
    }

    let frame = 0
    const start = window.performance?.now?.() ?? Date.now()

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(target * eased)
      if (progress < 1) frame = window.requestAnimationFrame(tick)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [target, duration, reduceMotion])

  return Math.round(value)
}
