import { hero, isLive, person } from '../../data/content'
import Icon from '../Icon/Icon'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className="container">
        <p className={`${styles.status} ${styles.step}`} style={{ '--i': 0 }}>
          <span className={styles.dot} aria-hidden="true" />
          {hero.status}
        </p>

        <h1 id="hero-heading" className={`${styles.headline} ${styles.step}`} style={{ '--i': 1 }}>
          {hero.headline}
        </h1>

        <p className={`${styles.subtext} ${styles.step}`} style={{ '--i': 2 }}>
          {hero.subtext}
        </p>

        <div className={`${styles.actions} ${styles.step}`} style={{ '--i': 3 }}>
          <a className="btn btn-primary" href={hero.primary.href}>
            {hero.primary.label}
          </a>
          {isLive(hero.secondary.href) && (
            <a className="btn btn-secondary" href={hero.secondary.href} download>
              <Icon name="download" size={18} />
              {hero.secondary.label}
            </a>
          )}
          <span className={styles.icons}>
            {isLive(person.github) && (
              <a
                className="btn btn-secondary btn-icon"
                href={person.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile (opens in a new tab)"
              >
                <Icon name="github" />
              </a>
            )}
            {isLive(person.linkedin) && (
              <a
                className="btn btn-secondary btn-icon"
                href={person.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile (opens in a new tab)"
              >
                <Icon name="linkedin" />
              </a>
            )}
          </span>
        </div>

        <p className={`${styles.stack} ${styles.step}`} style={{ '--i': 4 }}>
          {hero.stack.join(' · ')}
        </p>
      </div>
    </section>
  )
}
