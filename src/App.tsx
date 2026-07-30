import { AnimatePresence, motion } from 'framer-motion'
import { useSectionNav } from './hooks/useSectionNav'
import { useSectionStore } from './store/useSectionStore'
import { SectionNav } from './components/SectionNav'
import { HeroSection } from './sections/HeroSection'
import { PastTripsSection } from './sections/PastTripsSection'
import { UpcomingTripsSection } from './sections/UpcomingTripsSection'
import { StorySection } from './sections/StorySection'
import { ContactSection } from './sections/ContactSection'

const SECTION_COMPONENTS = [HeroSection, PastTripsSection, UpcomingTripsSection, StorySection, ContactSection]

const variants = {
  enter: (direction: 1 | -1) => ({ y: direction > 0 ? '100%' : '-100%', opacity: 0.4 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: 1 | -1) => ({ y: direction > 0 ? '-100%' : '100%', opacity: 0.4 }),
}

function App() {
  useSectionNav()
  const index = useSectionStore((s) => s.index)
  const direction = useSectionStore((s) => s.direction)
  const ActiveSection = SECTION_COMPONENTS[index]

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={index}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <ActiveSection />
        </motion.div>
      </AnimatePresence>
      <SectionNav />
    </div>
  )
}

export default App
