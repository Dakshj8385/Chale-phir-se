import { create } from 'zustand'

export const SECTIONS = ['hero', 'past-trips', 'upcoming-trips', 'story', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Home',
  'past-trips': 'Past Trips',
  'upcoming-trips': 'Upcoming Trips',
  story: 'Our Story',
  contact: 'Contact',
}

interface WheelPulse {
  direction: 1 | -1
  magnitude: number
  token: number
}

interface SectionState {
  index: number
  direction: 1 | -1
  locked: boolean
  wheelPulse: WheelPulse | null
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  setLocked: (locked: boolean) => void
  pushWheelPulse: (direction: 1 | -1, magnitude: number) => void
}

let pulseToken = 0

export const useSectionStore = create<SectionState>((set, get) => ({
  index: 0,
  direction: 1,
  locked: false,
  wheelPulse: null,
  next: () => {
    const { index } = get()
    if (index >= SECTIONS.length - 1) return
    set({ index: index + 1, direction: 1 })
  },
  prev: () => {
    const { index } = get()
    if (index <= 0) return
    set({ index: index - 1, direction: -1 })
  },
  goTo: (target) => {
    const { index } = get()
    if (target === index || target < 0 || target >= SECTIONS.length) return
    set({ index: target, direction: target > index ? 1 : -1 })
  },
  setLocked: (locked) => set({ locked }),
  pushWheelPulse: (direction, magnitude) => {
    pulseToken += 1
    set({ wheelPulse: { direction, magnitude, token: pulseToken } })
  },
}))
