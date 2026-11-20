import { createContext } from 'react'

export type MotionPreference = 'system' | 'reduce'

export interface MotionContextValue {
  /** What the user picked. */
  readonly motion: MotionPreference
  /** True when animations should be minimised right now. */
  readonly reduceMotion: boolean
  readonly setMotion: (motion: MotionPreference) => void
}

export const MotionContext = createContext<MotionContextValue | null>(null)
