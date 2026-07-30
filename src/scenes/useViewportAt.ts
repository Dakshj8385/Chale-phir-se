import { useThree } from '@react-three/fiber'
import { useMemo } from 'react'

/** Visible world-space width/height at a given camera-space depth (z), reactive
 * to canvas resize. Lets scene elements be placed as a fraction of "what's
 * actually on screen" instead of fixed world units — fixed units look fine on
 * a wide desktop viewport but fall outside the frame on a narrow mobile one,
 * since the camera's visible horizontal slice shrinks with the aspect ratio. */
export function useViewportAt(z: number) {
  const camera = useThree((s) => s.camera)
  const viewport = useThree((s) => s.viewport)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)

  return useMemo(() => {
    const v = viewport.getCurrentViewport(camera, [0, 0, z])
    return { width: v.width, height: v.height }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, viewport, width, height, z])
}
