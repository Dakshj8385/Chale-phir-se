export interface PastTripMedia {
  type: 'image' | 'video'
  src: string
  filename: string
}

export interface PastTripLocation {
  slug: string
  name: string
  cover: string | null
  mediaCount: number
  media: PastTripMedia[]
}

export interface UpcomingTrip {
  slug: string
  title: string
  tagline: string
  description: string
  startDate: string | null
  endDate: string | null
  price: number | string | null
  seatsLeft: number | null
  highlights: string[]
  cover: string | null
  gallery: string[]
}
