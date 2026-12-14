import { skills } from '../../data/content'
import { useReveal } from '../../hooks/useReveal'
import SectionHeader from '../SectionHeader/SectionHeader'
import styles from './Skills.module.css'

function Group({ group, index }) {
  const [ref, reveal] = useReveal()
  return (
    <li ref={ref} className={`${styles.group} ${reveal}`} style={{ '--i': index }}>
      <h3 className={styles.title}>{group.title}</h3>
      <p className={styles.explain}>{group.explain}</p>
      <ul className={styles.chips} aria-label={`${group.title} skills`}>
        {group.items.map((item) => (
          <li key={item} className={styles.chip}>
            {item}
          </li>
        ))}
      </ul>
    </li>
  )
}

function Background({ background }) {
  const [ref, reveal] = useReveal()
  return (
    <div ref={ref} className={`${styles.background} ${reveal}`}>
      <h3 id="background-heading" className={styles.title}>
        {background.heading}
      </h3>
      <dl className={styles.rows} aria-labelledby="background-heading">
        {background.rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt className={styles.rowLabel}>{row.label}</dt>
            <dd className={styles.rowBody}>
              <span className={styles.rowTitle}>{row.title}</span>
              {row.meta && <span className={styles.rowMeta}>{row.meta}</span>}
              {row.text && <span className={styles.rowText}>{row.text}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Skills() {
  return (
    <section id="skills" className={styles.section} aria-labelledby="skills-heading">
      <div className="container">
        <SectionHeader id="skills-heading" label={skills.label} heading={skills.heading} />
        <ul className={styles.groups}>
          {skills.groups.map((group, i) => (
            <Group key={group.title} group={group} index={i} />
          ))}
        </ul>
        <Background background={skills.background} />
      </div>
    </section>
  )
}
