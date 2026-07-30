import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useSectionStore } from '../store/useSectionStore'
import { siteConfig } from '../config/site'
import './FloatingTitle.css'

const WORDS = siteConfig.name.split(' ').map((word) => word.split(''))

export function FloatingTitle({ isActive, glowColor }: { isActive: boolean; glowColor: string }) {
  const wheelPulse = useSectionStore((s) => s.wheelPulse)
  const [pulseCount, setPulseCount] = useState(0)
  const reducedMotion = useReducedMotion()

  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const springRotateX = useSpring(rotateX, { stiffness: 120, damping: 14 })
  const springRotateY = useSpring(rotateY, { stiffness: 120, damping: 14 })

  useEffect(() => {
    if (!wheelPulse || !isActive) return
    setPulseCount((c) => c + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wheelPulse?.token, isActive])

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reducedMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    rotateY.set(px * 18)
    rotateX.set(py * -18)
  }

  function handleMouseLeave() {
    rotateX.set(0)
    rotateY.set(0)
  }

  let letterIndex = 0

  return (
    <div className="floating-title-hitbox" onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}>
      <motion.div
        className="floating-title-float"
        animate={reducedMotion ? undefined : { y: [0, -14, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          className="floating-title-tilt"
          style={{ rotateX: springRotateX, rotateY: springRotateY }}
          whileHover={{ scale: 1.06 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        >
          <motion.h1
            key={pulseCount}
            className="floating-title-text"
            style={{ ['--title-glow' as string]: glowColor }}
            initial={{ scale: 1, filter: 'blur(0px)' }}
            animate={{ scale: [1, 0.94, 1], filter: ['blur(0px)', 'blur(4px)', 'blur(0px)'] }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            {WORDS.map((word, wi) => (
              <span className="floating-title-word" key={wi}>
                {word.map((ch) => {
                  const i = letterIndex++
                  return (
                    <motion.span
                      key={i}
                      className="floating-title-letter"
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.035, duration: 0.5, ease: 'easeOut' }}
                    >
                      {ch}
                    </motion.span>
                  )
                })}
              </span>
            ))}
          </motion.h1>
        </motion.div>
      </motion.div>
      <motion.p
        className="floating-title-tagline"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
      >
        {siteConfig.tagline}
      </motion.p>
    </div>
  )
}
