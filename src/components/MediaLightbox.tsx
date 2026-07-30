import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import type { PastTripMedia } from '../data/types'
import './MediaLightbox.css'

interface MediaLightboxProps {
  title: string
  media: PastTripMedia[]
  activeIndex: number
  onClose: () => void
  onNavigate: (index: number) => void
}

export function MediaLightbox({ title, media, activeIndex, onClose, onNavigate }: MediaLightboxProps) {
  const item = media[activeIndex]

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % media.length)
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + media.length) % media.length)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeIndex, media.length, onClose, onNavigate])

  if (!item) return null

  // Rendered via portal directly under <body>: App.tsx's sliding section
  // track has an animated `transform`, which per the CSS spec turns it into
  // the containing block for any `position: fixed` descendant — without the
  // portal, this modal would anchor to the (currently scrolled) track
  // instead of the actual viewport.
  return createPortal(
    <AnimatePresence>
      <motion.div
        className="lightbox-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
          <header className="lightbox-header">
            <span>
              {title} — {activeIndex + 1}/{media.length}
            </span>
            <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </header>

          <div className="lightbox-stage">
            <button
              type="button"
              className="lightbox-nav lightbox-nav-prev"
              onClick={() => onNavigate((activeIndex - 1 + media.length) % media.length)}
              aria-label="Previous"
            >
              ‹
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={item.src}
                className="lightbox-media-wrap"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
              >
                {item.type === 'video' ? (
                  <video src={item.src} controls autoPlay playsInline className="lightbox-media" />
                ) : (
                  <img src={item.src} alt={`${title} photo`} className="lightbox-media" />
                )}
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              className="lightbox-nav lightbox-nav-next"
              onClick={() => onNavigate((activeIndex + 1) % media.length)}
              aria-label="Next"
            >
              ›
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  )
}
