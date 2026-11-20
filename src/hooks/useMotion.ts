import { useContext } from 'react'
import { MotionContext } from '@/lib/motion/context'

export function useMotion() {
  const context = useContext(MotionContext)
  if (!context) throw new Error('useMotion must be used inside <MotionProvider>')
  return context
}
