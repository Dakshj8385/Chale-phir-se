import { useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import { HERO_THEMES } from './heroThemes'
import { SkyBackdrop } from './SkyBackdrop'
import { MountainRange } from './MountainRange'
import { Celestial } from './Celestial'
import { CloudDrift } from './CloudDrift'
import type { TimeOfDay } from '../hooks/useTimeOfDay'

export function HeroScene({ timeOfDay, isActive }: { timeOfDay: TimeOfDay; isActive: boolean }) {
  const theme = HERO_THEMES[timeOfDay]
  const isMobile = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches, [])

  return (
    <Canvas
      style={{ position: 'absolute', inset: 0 }}
      dpr={isMobile ? [1, 1] : [1, 1.5]}
      frameloop={isActive ? 'always' : 'never'}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6], fov: 50, near: 0.1, far: 160 }}
    >
      <SkyBackdrop top={theme.skyTop} bottom={theme.skyBottom} />
      {theme.showStars && (
        <Stars
          radius={55}
          depth={25}
          count={isMobile ? 800 : 1600}
          factor={7}
          saturation={0}
          fade
          speed={0.4}
        />
      )}
      {theme.cloud && <CloudDrift color={theme.cloud.color} opacity={theme.cloud.opacity} />}
      <Celestial
        color={theme.celestial.color}
        glowColor={theme.celestial.glowColor}
        height={theme.celestial.height}
        size={theme.celestial.size}
      />
      <MountainRange palette={theme.mountainPalette} />
    </Canvas>
  )
}
