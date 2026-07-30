export type TimeOfDay = 'night' | 'dawn' | 'morning' | 'day' | 'dusk'

function bucketForHour(hour: number): TimeOfDay {
  if (hour >= 19 || hour < 5) return 'night'
  if (hour >= 5 && hour < 7) return 'dawn'
  if (hour >= 7 && hour < 11) return 'morning'
  if (hour >= 11 && hour < 16) return 'day'
  return 'dusk'
}

/** Reads the visitor's local hour once on load and buckets it into a scene.
 * `?hour=` in the URL overrides it for manual testing of every scene. */
export function useTimeOfDay(): TimeOfDay {
  const params = new URLSearchParams(window.location.search)
  const override = params.get('hour')
  const hour = override !== null && !Number.isNaN(Number(override)) ? Number(override) : new Date().getHours()
  return bucketForHour(((hour % 24) + 24) % 24)
}
