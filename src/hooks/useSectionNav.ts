import { useEffect, useRef } from 'react'
import { SECTIONS, useSectionStore } from '../store/useSectionStore'

const WHEEL_THRESHOLD = 24
const COOLDOWN_MS = 900

/** Intercepts wheel/touch/keyboard gestures and turns them into single-section
 * jumps, since the page itself never scrolls. */
export function useSectionNav() {
  const cooldownRef = useRef(false)
  const touchStartY = useRef<number | null>(null)

  useEffect(() => {
    const lock = () => {
      cooldownRef.current = true
      window.setTimeout(() => {
        cooldownRef.current = false
      }, COOLDOWN_MS)
    }

    const attemptMove = (direction: 1 | -1) => {
      const { index, locked } = useSectionStore.getState()
      if (locked) return
      if (direction === 1 && index >= SECTIONS.length - 1) return
      if (direction === -1 && index <= 0) return
      if (cooldownRef.current) return
      lock()
      if (direction === 1) useSectionStore.getState().next()
      else useSectionStore.getState().prev()
    }

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const direction: 1 | -1 = e.deltaY > 0 ? 1 : -1
      useSectionStore.getState().pushWheelPulse(direction, Math.min(Math.abs(e.deltaY), 120))
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return
      attemptMove(direction)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        attemptMove(1)
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        attemptMove(-1)
      }
    }

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current === null) return
      const endY = e.changedTouches[0]?.clientY ?? touchStartY.current
      const delta = touchStartY.current - endY
      touchStartY.current = null
      if (Math.abs(delta) < 40) return
      const direction: 1 | -1 = delta > 0 ? 1 : -1
      useSectionStore.getState().pushWheelPulse(direction, Math.min(Math.abs(delta), 120))
      attemptMove(direction)
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd)

    return () => {
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])
}
