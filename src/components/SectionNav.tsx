import { SECTIONS, SECTION_LABELS, useSectionStore } from '../store/useSectionStore'
import './SectionNav.css'

export function SectionNav() {
  const index = useSectionStore((s) => s.index)
  const goTo = useSectionStore((s) => s.goTo)

  return (
    <nav className="section-nav" aria-label="Page sections">
      <ul>
        {SECTIONS.map((id, i) => (
          <li key={id}>
            <button
              type="button"
              className={i === index ? 'active' : ''}
              onClick={() => goTo(i)}
              aria-current={i === index}
            >
              <span className="dot" />
              <span className="label">{SECTION_LABELS[id]}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
