import { useState } from 'react'
import { isLive, work } from '../../data/content'
import { useReveal } from '../../hooks/useReveal'
import SectionHeader from '../SectionHeader/SectionHeader'
import FeaturedProject from './FeaturedProject'
import FilterChips from './FilterChips'
import ProjectCard from './ProjectCard'
import styles from './Work.module.css'

// Only finished projects with a code link are shown (see `finished` in content.js).
const shownProjects = work.projects.filter((p) => p.finished && isLive(p.codeUrl))

// The first chip ("All") always shows; any other chip needs at least one shown project.
const [allFilter, ...tagFilters] = work.filters
const filters = [allFilter, ...tagFilters.filter((tag) => shownProjects.some((p) => p.tags.includes(tag)))]

export default function Work() {
  const [filter, setFilter] = useState(allFilter)
  const [subRef, subReveal] = useReveal()
  const [gridRef, , gridVisible] = useReveal({ threshold: 0.05 })

  const projects =
    filter === allFilter ? shownProjects : shownProjects.filter((p) => p.tags.includes(filter))

  return (
    <section id="work" className={styles.section} aria-labelledby="work-heading">
      <div className="container">
        <SectionHeader
          id="work-heading"
          label={work.label}
          heading={work.heading}
          aside={
            isLive(work.allCode.href) && (
              <a className="text-link" href={work.allCode.href} target="_blank" rel="noopener noreferrer">
                {work.allCode.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            )
          }
        />

        <FeaturedProject project={work.featured} />

        <div ref={subRef} className={`${styles.subhead} ${subReveal}`}>
          <div>
            <h3 className={styles.subheading}>{work.subheading}</h3>
            <p className={styles.caption}>{work.caption}</p>
          </div>
          <FilterChips options={filters} active={filter} onChange={setFilter} />
        </div>

        <p className="visually-hidden" aria-live="polite">
          {`Showing ${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`}
        </p>

        <div ref={gridRef} className={gridVisible ? styles.visible : ''}>
          {/* key={filter} remounts the list so it fades in again after each filter change */}
          <ul key={filter} className={styles.grid}>
            {projects.map((project, i) => (
              <ProjectCard key={project.title} project={project} index={i} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
