import { useTimeOfDay } from '../hooks/useTimeOfDay'
import { HERO_THEMES } from '../scenes/heroThemes'
import { HeroScene } from '../scenes/HeroScene'
import { FloatingTitle } from '../components/FloatingTitle'
import { useSectionStore } from '../store/useSectionStore'
import './HeroSection.css'

export function HeroSection() {
  const timeOfDay = useTimeOfDay()
  const theme = HERO_THEMES[timeOfDay]
  const index = useSectionStore((s) => s.index)

  return (
    <section className="hero-section">
      <HeroScene timeOfDay={timeOfDay} isActive={index === 0} />
      <div className="hero-overlay">
        <FloatingTitle isActive={index === 0} glowColor={theme.titleGlow} />
        <p className="hero-scene-label">{theme.label}</p>
        <div className="hero-scroll-hint">
          <span>Scroll or swipe to explore</span>
          <span className="hero-scroll-hint-arrow">↓</span>
        </div>
      </div>
    </section>
  )
}
