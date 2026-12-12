import styles from './FilterChips.module.css'

export default function FilterChips({ options, active, onChange }) {
  return (
    <div className={styles.chips} role="group" aria-label="Filter projects by technology">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.chip}
          aria-pressed={active === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
