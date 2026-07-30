import { motion } from 'framer-motion'
import upcomingTrips from '../data/upcomingTrips.generated.json'
import type { UpcomingTrip } from '../data/types'
import { siteConfig } from '../config/site'
import './UpcomingTripsSection.css'

const trips = upcomingTrips as UpcomingTrip[]

function formatDateRange(start: string | null, end: string | null) {
  if (!start) return 'Dates coming soon'
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  const startLabel = new Date(start).toLocaleDateString('en-IN', opts)
  if (!end) return startLabel
  const endLabel = new Date(end).toLocaleDateString('en-IN', { ...opts, year: 'numeric' })
  return `${startLabel} – ${endLabel}`
}

function formatPrice(price: number | string | null) {
  if (price === null) return 'Price on request'
  if (typeof price === 'number') return `₹${price.toLocaleString('en-IN')}`
  return price
}

export function UpcomingTripsSection() {
  return (
    <section className="trips-section upcoming-trips-section">
      <div className="section-heading">
        <span className="section-eyebrow">Your next family, boarding soon</span>
        <h2>Upcoming Trips</h2>
      </div>

      {trips.length === 0 ? (
        <p className="section-empty">
          Add a folder with an <code>info.json</code> under <code>public/upcoming-trips</code> to list a trip here.
        </p>
      ) : (
        <div className="upcoming-grid">
          {trips.map((trip, i) => (
            <motion.article
              key={trip.slug}
              className="trip-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              <div className="trip-card-image" style={{ backgroundImage: trip.cover ? `url(${trip.cover})` : undefined }}>
                {trip.seatsLeft !== null && trip.seatsLeft <= 5 && (
                  <span className="trip-badge">{trip.seatsLeft} seats left</span>
                )}
              </div>
              <div className="trip-card-body">
                <span className="trip-dates">{formatDateRange(trip.startDate, trip.endDate)}</span>
                <h3>{trip.title}</h3>
                {trip.tagline && <p className="trip-tagline">{trip.tagline}</p>}
                {trip.description && <p className="trip-description">{trip.description}</p>}
                {trip.highlights.length > 0 && (
                  <ul className="trip-highlights">
                    {trip.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                )}
                <div className="trip-footer">
                  <span className="trip-price">{formatPrice(trip.price)}</span>
                  <a
                    className="trip-cta"
                    href={`${siteConfig.contact.whatsapp}?text=${encodeURIComponent(`Hey! I'd like to join ${trip.title}`)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Enquire
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </section>
  )
}
