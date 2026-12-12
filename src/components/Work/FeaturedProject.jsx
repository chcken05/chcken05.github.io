import { isLive } from '../../data/content'
import { useReveal } from '../../hooks/useReveal'
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback'
import Tags from './Tags'
import styles from './FeaturedProject.module.css'

export default function FeaturedProject({ project }) {
  const [ref, reveal] = useReveal()

  return (
    <article ref={ref} className={`${styles.card} ${reveal}`} aria-labelledby="featured-title">
      <div className={styles.body}>
        <p className={styles.label}>{project.label}</p>
        <h3 id="featured-title" className={styles.title}>
          {project.title}
        </h3>
        <p className={styles.summary}>{project.summary}</p>

        <ul className={styles.points}>
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>

        <Tags items={project.tags} />

        <div className={styles.links}>
          {isLive(project.codeUrl) && (
            <a className="text-link" href={project.codeUrl} target="_blank" rel="noopener noreferrer">
              View code ↗<span className="visually-hidden"> for {project.title} (opens in a new tab)</span>
            </a>
          )}
          {isLive(project.demoUrl) && (
            <a className="text-link" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              Demo video ↗<span className="visually-hidden"> for {project.title} (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>

      <div className={styles.phones}>
        {project.images.map((image, i) => (
          <div key={image.src} className={styles.phone}>
            <div className={styles.screen}>
              <ImageWithFallback
                src={image.src}
                alt={image.alt}
                width={270}
                height={570}
                placeholder={`Screen ${i + 1}`}
                previewable
                showHint={false}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}
