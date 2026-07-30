// Shared between MountainRange (which builds the ridge geometry) and
// Celestial (which needs to know exactly where the nearest ridge line sits
// at the sun/moon's x, so it can place itself just above it instead of
// either floating obviously in front of the silhouette or getting swallowed
// by it).
export const RIDGE_WIDTH = 42
export const RIDGE_SEGMENTS = 40
export const RIDGE_BASELINE = 6

export interface RidgeLayerConfig {
  z: number
  seed: number
  peakHeight: number
  groupY: number
}

export const FRONT_RIDGE: RidgeLayerConfig = { z: -5, seed: 8.7, peakHeight: 4.1, groupY: -2.4 }
export const MID_RIDGE: RidgeLayerConfig = { z: -7, seed: 4.1, peakHeight: 3.2, groupY: -2.4 }
export const BACK_RIDGE: RidgeLayerConfig = { z: -9, seed: 1.3, peakHeight: 2.4, groupY: -2.4 }

function ridgeNoise(i: number, seed: number) {
  return Math.sin(i * 1.7 + seed) * 0.5 + Math.sin(i * 0.6 + seed * 2.3) * 0.5 + Math.sin(i * 3.1 + seed * 0.7) * 0.25
}

/** World-space y of a ridge's line at a given world x (ignores the small
 * pointer-parallax offset applied at render time — negligible for placement
 * purposes). */
export function ridgeHeightAt(worldX: number, layer: RidgeLayerConfig) {
  const i = ((worldX + RIDGE_WIDTH / 2) / RIDGE_WIDTH) * RIDGE_SEGMENTS
  const noise = ridgeNoise(i, layer.seed)
  const localY = layer.peakHeight * 0.5 + noise * (layer.peakHeight * 0.5)
  return localY + layer.groupY
}
