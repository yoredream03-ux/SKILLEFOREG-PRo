import { useEffect, useMemo, type ReactNode } from 'react'
import { MotionContext, type MotionPreference } from '@/lib/motion/context'
import { STORAGE_PREFIX } from '@/lib/env'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useMediaQuery } from '@/hooks/useMediaQuery'

const STORAGE_KEY = `${STORAGE_PREFIX}motion`

/**
 * Motion has two sources: the operating-system preference and an explicit
 * in-app override. The override can only reduce motion, never force it.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [motion, setMotion] = useLocalStorage<MotionPreference>(STORAGE_KEY, 'system')
  const reduceMotion = motion === 'reduce' || systemReduced

  useEffect(() => {
    const root = document.documentElement
    root.dataset.reduceMotion = reduceMotion ? 'true' : 'false'
  }, [reduceMotion])

  const value = useMemo(
    () => ({ motion, reduceMotion, setMotion }),
    [motion, reduceMotion, setMotion],
  )

  return <MotionContext value={value}>{children}</MotionContext>
}
