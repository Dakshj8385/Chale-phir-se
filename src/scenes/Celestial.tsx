import { useMemo } from 'react'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'
import { useViewportAt } from './useViewportAt'

interface CelestialProps {
  color: string
  glowColor: string
  height: number
  size: number
}

const CELESTIAL_Z = -4.5

export function Celestial({ color, glowColor, height, size }: CelestialProps) {
  const texture = getGlowTexture()
  const y = -3 + height * 8
  const { width } = useViewportAt(CELESTIAL_Z)
  const x = -width * 0.23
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
