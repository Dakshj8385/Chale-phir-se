import { motion } from 'framer-motion'
import { siteConfig } from '../config/site'
import './StorySection.css'

export function StorySection() {
  return (
    <section className="story-section">
      <div className="story-content">
        <span className="section-eyebrow">Our Story</span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {siteConfig.aboutHeadline}
        </motion.h2>
        {siteConfig.aboutBody.map((para, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.1 }}
          >
            {para}
          </motion.p>
        ))}
      </div>
    </section>
  )
}
