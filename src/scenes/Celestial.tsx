import { useMemo } from 'react'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'
import { useViewportAt } from './useViewportAt'
import { FRONT_RIDGE, ridgeHeightAt } from './ridge'

interface CelestialProps {
  color: string
  glowColor: string
  height: number
  size: number
}

// Sits behind the nearest mountain layer but in front of the two
// further-back ones, so a low sun/moon at dawn/dusk can realistically graze
// the closest ridge instead of floating in front of the whole silhouette.
const CELESTIAL_Z = -6
// How far above the ridge line (at the sun/moon's own x) it's allowed to sit
// at minimum — enough to always show most of the disc, never fully swallowed.
const RIDGE_CLEARANCE = 1.1

export function Celestial({ color, glowColor, height, size }: CelestialProps) {
  const texture = getGlowTexture()
  const { width } = useViewportAt(CELESTIAL_Z)
  const x = -width * 0.23
  // The procedural ridge's height at this exact x varies with its noise seed
  // and isn't something we can predict from `height` alone — without this,
  // a low dawn/dusk sun can land squarely inside the ridge's silhouette and
  // vanish completely instead of realistically peeking over/through it.
  const ridgeY = ridgeHeightAt(x, FRONT_RIDGE)
  const y = Math.max(-3 + height * 8, ridgeY + RIDGE_CLEARANCE)
  const glowMaterial = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: texture,
        color: glowColor,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [texture, glowColor],
  )
  const coreMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color, fog: false }), [color])

  return (
    <group position={[x, y, CELESTIAL_Z]}>
      <sprite material={glowMaterial} scale={[size * 5, size * 5, 1]} />
      <mesh material={coreMaterial}>
        <circleGeometry args={[size * 0.9, 32]} />
      </mesh>
    </group>
  )
}
