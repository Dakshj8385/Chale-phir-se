import { useMemo } from 'react'
import * as THREE from 'three'

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const FRAGMENT_SHADER = `
  varying vec2 vUv;
  uniform vec3 colorTop;
  uniform vec3 colorBottom;
  void main() {
    gl_FragColor = vec4(mix(colorBottom, colorTop, vUv.y), 1.0);
  }
`

export function SkyBackdrop({ top, bottom }: { top: string; bottom: string }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          colorTop: { value: new THREE.Color(top) },
          colorBottom: { value: new THREE.Color(bottom) },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        depthWrite: false,
        fog: false,
      }),
    // Re-created only if the palette changes (effectively once per page load).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [top, bottom],
  )

  return (
    <mesh position={[0, 0, -20]} material={material} renderOrder={-10}>
      <planeGeometry args={[60, 34]} />
    </mesh>
  )
}
