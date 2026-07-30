import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BACK_RIDGE, FRONT_RIDGE, MID_RIDGE, RIDGE_BASELINE, RIDGE_SEGMENTS, RIDGE_WIDTH } from './ridge'
import type { RidgeLayerConfig } from './ridge'

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function buildRidgeShape(seed: number, width: number, baseline: number, peakHeight: number) {
  const shape = new THREE.Shape()
  // Fine enough that even the narrow horizontal slice visible on a portrait
  // phone screen (a fraction of the full width) still shows real jaggedness
  // instead of a single flat line segment.
  const segments = RIDGE_SEGMENTS
  shape.moveTo(-width / 2, -baseline)
  for (let i = 0; i <= segments; i++) {
    const x = -width / 2 + (width * i) / segments
    const noise =
      Math.sin(i * 1.7 + seed) * 0.5 + Math.sin(i * 0.6 + seed * 2.3) * 0.5 + Math.sin(i * 3.1 + seed * 0.7) * 0.25
    const y = peakHeight * 0.5 + noise * (peakHeight * 0.5)
    shape.lineTo(x, y)
  }
  shape.lineTo(width / 2, -baseline)
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
}

interface LayerProps extends RidgeLayerConfig {
  color: string
  parallaxFactor: number
}

function MountainLayer({ color, z, seed, peakHeight, groupY, parallaxFactor }: LayerProps) {
  const geometry = useMemo(() => buildRidgeShape(seed, RIDGE_WIDTH, RIDGE_BASELINE, peakHeight), [seed, peakHeight])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color, fog: false }), [color])
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (PREFERS_REDUCED_MOTION || !groupRef.current) return
    const targetX = state.pointer.x * parallaxFactor
    const targetY = groupY + state.pointer.y * parallaxFactor * 0.4
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.04
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.04
  })

  return (
    <group ref={groupRef} position={[0, groupY, z]}>
      <mesh geometry={geometry} material={material} />
    </group>
  )
}

export function MountainRange({ palette }: { palette: [string, string, string] }) {
  return (
    <>
      <MountainLayer color={palette[0]} {...BACK_RIDGE} parallaxFactor={0.12} />
      <MountainLayer color={palette[1]} {...MID_RIDGE} parallaxFactor={0.22} />
      <MountainLayer color={palette[2]} {...FRONT_RIDGE} parallaxFactor={0.34} />
    </>
  )
}
