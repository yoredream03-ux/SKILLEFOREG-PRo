import { useEffect, useRef } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMotion } from '@/hooks/useMotion'

/**
 * Ambient glow that follows a fine pointer. Updates CSS custom properties
 * directly (no React state) so pointer movement never re-renders the tree.
 * Coarse pointers and reduced-motion users never mount the listener.
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null)
  const coarsePointer = useMediaQuery('(pointer: coarse)')
  const { reduceMotion } = useMotion()
  const enabled = !coarsePointer && !reduceMotion

  useEffect(() => {
    const node = ref.current
    if (!enabled || !node) return

    let frame = 0
    let x = 0
    let y = 0

    const paint = () => {
      frame = 0
      node.style.setProperty('--glow-x', `${x}px`)
      node.style.setProperty('--glow-y', `${y}px`)
      node.dataset.active = 'true'
    }

    const onPointerMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      if (frame === 0) frame = window.requestAnimationFrame(paint)
    }

    const hide = () => {
      node.dataset.active = 'false'
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', hide)
    window.addEventListener('blur', hide)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', hide)
      window.removeEventListener('blur', hide)
      if (frame !== 0) window.cancelAnimationFrame(frame)
      delete node.dataset.active
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-glow pointer-events-none fixed inset-0 -z-10"
    />
  )
}
