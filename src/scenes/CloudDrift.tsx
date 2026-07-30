import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getGlowTexture } from './glowTexture'

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

interface PuffConfig {
  x: number
  y: number
  scale: number
  speed: number
}

const PUFFS: PuffConfig[] = [
  { x: -9, y: 5.4, scale: 3.2, speed: 0.05 },
  { x: -3.5, y: 6.6, scale: 2.4, speed: 0.035 },
  { x: 6, y: 5.8, scale: 3.6, speed: 0.06 },
  { x: 10, y: 6.9, scale: 2.6, speed: 0.045 },
]

export function CloudDrift({ color, opacity }: { color: string; opacity: number }) {
  const texture = getGlowTexture()
  const groupRef = useRef<THREE.Group>(null)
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
    groupRef.current.children.forEach((child, i) => {
      child.position.x += PUFFS[i].speed * delta * 10
      if (child.position.x > 16) child.position.x = -16
    })
  })

  return (
    <group ref={groupRef} position={[0, 0, -14]}>
      {PUFFS.map((p, i) => (
        <sprite key={i} material={material} position={[p.x, p.y, 0]} scale={[p.scale * 1.8, p.scale, 1]} />
      ))}
    </group>
  )
}
