import type { TimeOfDay } from '../hooks/useTimeOfDay'

export interface HeroTheme {
  id: TimeOfDay
  label: string
  skyTop: string
  skyBottom: string
  showStars: boolean
  celestial: {
    color: string
    glowColor: string
    /** 0 = sits at the horizon, 1 = high overhead */
    height: number
    size: number
  }
  /** back-to-front mountain silhouette colors */
  mountainPalette: [string, string, string]
  cloud?: { color: string; opacity: number }
  titleGlow: string
}

export const HERO_THEMES: Record<TimeOfDay, HeroTheme> = {
  night: {
    id: 'night',
    label: 'Stargazing from the mountains',
    skyTop: '#060a1f',
    skyBottom: '#2a3568',
    showStars: true,
    celestial: { color: '#eef2ff', glowColor: '#c7d2fe', height: 0.72, size: 0.5 },
    mountainPalette: ['#1c2246', '#12162f', '#070811'],
    titleGlow: '#c7d2fe',
  },
  dawn: {
    id: 'dawn',
    label: 'Sunrise over the peaks',
    skyTop: '#3a3a6e',
    skyBottom: '#f4a86b',
    showStars: false,
    celestial: { color: '#ffd9a0', glowColor: '#ff9f6b', height: 0.22, size: 0.85 },
    mountainPalette: ['#5b4468', '#3d2f4d', '#221a2c'],
    cloud: { color: '#ffcba6', opacity: 0.35 },
    titleGlow: '#ffcf9e',
  },
  morning: {
    id: 'morning',
    label: 'Golden morning light',
    skyTop: '#4d9be6',
    skyBottom: '#bfe4f0',
    showStars: false,
    celestial: { color: '#fff3c4', glowColor: '#ffe38a', height: 0.55, size: 0.6 },
    mountainPalette: ['#5f7f92', '#3c5b6d', '#233c49'],
    cloud: { color: '#ffffff', opacity: 0.55 },
    titleGlow: '#fff3c4',
  },
  day: {
    id: 'day',
    label: 'Bright skies, open trails',
    skyTop: '#1e88d6',
    skyBottom: '#cdeefb',
    showStars: false,
    celestial: { color: '#fffbe0', glowColor: '#fff2a8', height: 0.82, size: 0.5 },
    mountainPalette: ['#3f7d6b', '#2a5c4f', '#173d34'],
    cloud: { color: '#ffffff', opacity: 0.75 },
    titleGlow: '#ffffff',
  },
  dusk: {
    id: 'dusk',
    label: 'Sunset from the ridgeline',
    skyTop: '#241b45',
    skyBottom: '#e8623f',
    showStars: false,
    celestial: { color: '#ffb37b', glowColor: '#ff7a5c', height: 0.2, size: 0.8 },
    mountainPalette: ['#3a2440', '#26172f', '#140d1c'],
    cloud: { color: '#ff9d7a', opacity: 0.3 },
    titleGlow: '#ffb37b',
  },
}
