import { useReveal } from '../../hooks/useReveal'
import styles from './SectionHeader.module.css'

export default function SectionHeader({ id, label, heading, intro, aside }) {
  const [ref, reveal] = useReveal()

  return (
    <header ref={ref} className={`${styles.header} ${reveal}`}>
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        <h2 id={id} className={styles.heading}>
          {heading}
        </h2>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
      {aside && <div className={styles.aside}>{aside}</div>}
    </header>
  )
}
