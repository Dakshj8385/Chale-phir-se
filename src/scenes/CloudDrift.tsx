import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'
import { useViewportAt } from './useViewportAt'

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const CLOUD_Z = -14

interface PuffConfig {
  /** horizontal position as a fraction of the visible half-width at CLOUD_Z,
   * so puffs stay on screen regardless of viewport aspect ratio */
  xFraction: number
  y: number
  scale: number
  speed: number
}

const PUFFS: PuffConfig[] = [
  { xFraction: -0.6, y: 5.4, scale: 3.2, speed: 0.05 },
  { xFraction: -0.24, y: 6.6, scale: 2.4, speed: 0.035 },
  { xFraction: 0.4, y: 5.8, scale: 3.6, speed: 0.06 },
  { xFraction: 0.67, y: 6.9, scale: 2.6, speed: 0.045 },
]

export function CloudDrift({ color, opacity }: { color: string; opacity: number }) {
  const texture = getGlowTexture()
  const groupRef = useRef<THREE.Group>(null)
  const { width } = useViewportAt(CLOUD_Z)
  const halfWidth = width / 2
  const wrapBoundRef = useRef(halfWidth)
  wrapBoundRef.current = halfWidth * 1.15

  const material = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: texture,
        color,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    [texture, color, opacity],
  )

  useFrame((_, delta) => {
    if (PREFERS_REDUCED_MOTION || !groupRef.current) return
    const bound = wrapBoundRef.current
    groupRef.current.children.forEach((child, i) => {
      child.position.x += PUFFS[i].speed * delta * 10
      if (child.position.x > bound) child.position.x = -bound
    })
  })

  return (
    <group ref={groupRef} position={[0, 0, CLOUD_Z]}>
      {PUFFS.map((p, i) => (
        <sprite
          key={i}
          material={material}
          position={[p.xFraction * halfWidth, p.y, 0]}
          scale={[p.scale * 1.8, p.scale, 1]}
        />
      ))}
    </group>
  )
}
