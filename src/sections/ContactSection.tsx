import { motion } from 'framer-motion'
import { siteConfig } from '../config/site'
import './ContactSection.css'

export function ContactSection() {
  return (
    <section className="contact-section">
      <motion.div
        className="contact-content"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="section-eyebrow">Let's go</span>
        <h2>Ready to become family with strangers?</h2>
        <p>Reach out and we'll find you a trip that fits.</p>
        <div className="contact-links">
          <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
          <a href={siteConfig.contact.whatsapp} target="_blank" rel="noreferrer">
            WhatsApp Us
          </a>
          <a href={siteConfig.contact.instagram} target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
        <p className="contact-footer">
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
      </motion.div>
    </section>
  )
}
