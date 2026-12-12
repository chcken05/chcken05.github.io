import { isLive } from '../../data/content'
import ImageWithFallback from '../ImageWithFallback/ImageWithFallback'
import Tags from './Tags'
import styles from './ProjectCard.module.css'

export default function ProjectCard({ project, index }) {
  const hasLinks = isLive(project.codeUrl) || isLive(project.liveUrl)

  return (
    <li className={styles.item} style={{ '--i': index }}>
      <article className={styles.card}>
        <div className={styles.media}>
          <ImageWithFallback
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            width={800}
            height={500}
            previewable
          />
        </div>
        <div className={styles.body}>
          <h4 className={styles.title}>{project.title}</h4>
          <p className={styles.description}>{project.description}</p>
          <Tags items={project.tags} />
          {hasLinks && (
            <div className={styles.links}>
              {isLive(project.codeUrl) && (
                <a className="text-link" href={project.codeUrl} target="_blank" rel="noopener noreferrer">
                  View code ↗<span className="visually-hidden"> for {project.title} (opens in a new tab)</span>
                </a>
              )}
              {isLive(project.liveUrl) && (
                <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  Try it ↗<span className="visually-hidden"> {project.title} (opens in a new tab)</span>
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    </li>
  )
}
