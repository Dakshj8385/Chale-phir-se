import { motion } from 'framer-motion'
import { useSectionNav } from './hooks/useSectionNav'
import { SECTIONS, useSectionStore } from './store/useSectionStore'
import { SectionNav } from './components/SectionNav'
import { HeroSection } from './sections/HeroSection'
import { PastTripsSection } from './sections/PastTripsSection'
import { UpcomingTripsSection } from './sections/UpcomingTripsSection'
import { StorySection } from './sections/StorySection'
import { ContactSection } from './sections/ContactSection'

const SECTION_COMPONENTS = [HeroSection, PastTripsSection, UpcomingTripsSection, StorySection, ContactSection]

function App() {
  useSectionNav()
  const index = useSectionStore((s) => s.index)

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', touchAction: 'none' }}>
      <motion.div
        animate={{ y: `-${index * 100}dvh` }}
        transition={{ duration: 0.85, ease: [0.65, 0, 0.35, 1] }}
        style={{ width: '100%', height: `${SECTIONS.length * 100}dvh` }}
      >
        {SECTION_COMPONENTS.map((Section, i) => (
          <div key={i} style={{ width: '100%', height: '100dvh' }}>
            <Section />
          </div>
        ))}
      </motion.div>
      <SectionNav />
    </div>
  )
}

export default App
