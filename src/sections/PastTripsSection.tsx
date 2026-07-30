import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import pastTrips from '../data/pastTrips.generated.json'
import type { PastTripLocation } from '../data/types'
import { MediaLightbox } from '../components/MediaLightbox'
import './PastTripsSection.css'

const locations = pastTrips as PastTripLocation[]

export function PastTripsSection() {
  const [openSlug, setOpenSlug] = useState<string | null>(null)
  const [mediaIndex, setMediaIndex] = useState(0)

  const openLocation = useMemo(() => locations.find((l) => l.slug === openSlug) ?? null, [openSlug])

  return (
    <section className="trips-section past-trips-section">
      <div className="section-heading">
        <span className="section-eyebrow">Where we've already been family</span>
        <h2>Past Trips</h2>
      </div>

      {locations.length === 0 ? (
        <p className="section-empty">
          Drop location folders with photos/videos into <code>public/past-trips</code> — they'll show up here
          automatically.
        </p>
      ) : (
        <div className="trip-grid">
          {locations.map((loc, i) => (
            <motion.button
              key={loc.slug}
              type="button"
              className="location-card"
              onClick={() => {
                setOpenSlug(loc.slug)
                setMediaIndex(0)
              }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -6 }}
            >
              <div
                className="location-card-image"
                style={{ backgroundImage: loc.cover ? `url(${loc.cover})` : undefined }}
              />
              <div className="location-card-info">
                <h3>{loc.name}</h3>
                <span>
                  {loc.mediaCount} {loc.mediaCount === 1 ? 'memory' : 'memories'}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {openLocation && (
        <MediaLightbox
          title={openLocation.name}
          media={openLocation.media}
          activeIndex={mediaIndex}
          onClose={() => setOpenSlug(null)}
          onNavigate={setMediaIndex}
        />
      )}
    </section>
  )
}
