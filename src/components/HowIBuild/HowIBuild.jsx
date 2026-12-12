import { how } from '../../data/content'
import { useReveal } from '../../hooks/useReveal'
import SectionHeader from '../SectionHeader/SectionHeader'
import styles from './HowIBuild.module.css'

function Principle({ item, index }) {
  const [ref, reveal] = useReveal()
  return (
    <li ref={ref} className={`${styles.card} ${reveal}`} style={{ '--i': index }}>
      <span className={styles.number} aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <h3 className={styles.title}>{item.title}</h3>
      <p className={styles.text}>{item.text}</p>
    </li>
  )
}

export default function HowIBuild() {
  const [exampleRef, exampleReveal] = useReveal()

  return (
    <section id="how" className={styles.section} aria-labelledby="how-heading">
      <div className="container">
        <SectionHeader id="how-heading" label={how.label} heading={how.heading} intro={how.intro} />

        <ol className={styles.grid}>
          {how.principles.map((item, i) => (
            <Principle key={item.title} item={item} index={i} />
          ))}
        </ol>

        <figure ref={exampleRef} className={`${styles.example} ${exampleReveal}`}>
          <figcaption className={styles.exampleLabel}>{how.example.label}</figcaption>
          <blockquote className={styles.exampleText}>
            <p>{how.example.text}</p>
          </blockquote>
        </figure>

        <p className={styles.tools}>{how.tools}</p>
      </div>
    </section>
  )
}
