import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const PREFERS_REDUCED_MOTION =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function buildRidgeShape(seed: number, width: number, baseline: number, peakHeight: number) {
  const shape = new THREE.Shape()
  // Fine enough that even the narrow horizontal slice visible on a portrait
  // phone screen (a fraction of the full width) still shows real jaggedness
  // instead of a single flat line segment.
  const segments = 40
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

interface LayerProps {
  color: string
  z: number
  seed: number
  peakHeight: number
  parallaxFactor: number
}

function MountainLayer({ color, z, seed, peakHeight, parallaxFactor }: LayerProps) {
  const geometry = useMemo(() => buildRidgeShape(seed, 42, 6, peakHeight), [seed, peakHeight])
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color, fog: false }), [color])
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (PREFERS_REDUCED_MOTION || !groupRef.current) return
    const targetX = state.pointer.x * parallaxFactor
    const targetY = state.pointer.y * parallaxFactor * 0.4
    groupRef.current.position.x += (targetX - groupRef.current.position.x) * 0.04
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.04
  })

  return (
    <group ref={groupRef} position={[0, -2.4, z]}>
      <mesh geometry={geometry} material={material} />
    </group>
  )
}

export function MountainRange({ palette }: { palette: [string, string, string] }) {
  return (
    <>
      <MountainLayer color={palette[0]} z={-9} seed={1.3} peakHeight={2.4} parallaxFactor={0.12} />
      <MountainLayer color={palette[1]} z={-7} seed={4.1} peakHeight={3.2} parallaxFactor={0.22} />
      <MountainLayer color={palette[2]} z={-5} seed={8.7} peakHeight={4.1} parallaxFactor={0.34} />
    </>
  )
}
