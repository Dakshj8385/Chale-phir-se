import { useEffect, useRef } from 'react'
import { SECTIONS, useSectionStore } from '../store/useSectionStore'

const WHEEL_THRESHOLD = 24
const COOLDOWN_MS = 900
const SCROLLABLE_SELECTOR = '.trips-section, .story-section, .contact-section'

/** True if `el` still has room to scroll further in `direction` (1 = toward
 * its bottom, -1 = toward its top). Sections with no overflow (content fits
 * the viewport) always return false, so they never swallow the gesture. */
function canScrollFurther(el: Element, direction: 1 | -1) {
  const maxScroll = el.scrollHeight - el.clientHeight
  if (maxScroll <= 1) return false
  return direction === 1 ? el.scrollTop < maxScroll - 1 : el.scrollTop > 1
}

/** Intercepts wheel/touch/keyboard gestures and turns them into single-section
 * jumps, since the page itself never scrolls — except when the gesture
 * happens over a section whose content overflows (e.g. a long Past Trips
 * grid), in which case it's handed off to that section's own native scroll
 * until it hits the top/bottom, only then triggering a section change. */
export function useSectionNav() {
  const cooldownRef = useRef(false)
  const touchStartY = useRef<number | null>(null)
  const touchStartTarget = useRef<Element | null>(null)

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
      const direction: 1 | -1 = e.deltaY > 0 ? 1 : -1
      const scrollEl = (e.target as Element | null)?.closest?.(SCROLLABLE_SELECTOR)
      if (scrollEl && canScrollFurther(scrollEl, direction)) return

      e.preventDefault()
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
      touchStartTarget.current = e.target as Element | null
    }

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartY.current === null) return
      const endY = e.changedTouches[0]?.clientY ?? touchStartY.current
      const delta = touchStartY.current - endY
      const startTarget = touchStartTarget.current
      touchStartY.current = null
      touchStartTarget.current = null
      if (Math.abs(delta) < 40) return

      const direction: 1 | -1 = delta > 0 ? 1 : -1
      const scrollEl = startTarget?.closest?.(SCROLLABLE_SELECTOR)
      if (scrollEl && canScrollFurther(scrollEl, direction)) return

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
