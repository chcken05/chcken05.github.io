import { person } from '../../data/content'
import styles from './Footer.module.css'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>
          © {year} {person.name}
        </p>
        <a className={styles.top} href="#top">
          Back to top ↑
        </a>
      </div>
    </footer>
  )
}
