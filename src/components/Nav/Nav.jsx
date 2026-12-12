import { useEffect, useRef, useState } from 'react'
import { nav, person } from '../../data/content'
import styles from './Nav.module.css'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the phone menu on Esc, lock page scroll while it's open, and move focus into it.
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector('a')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  // Close the menu if the window grows to desktop width.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 861px)')
    const onChange = (e) => e.matches && setOpen(false)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const close = () => setOpen(false)

  return (
    <header className={`${styles.nav} ${scrolled || open ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <a className={styles.brand} href="#top" onClick={close}>
          <span className={styles.monogram} aria-hidden="true">
            {person.monogram}
          </span>
          <span className={styles.name}>{person.shortName}</span>
        </a>

        <nav className={styles.desktop} aria-label="Main">
          <ul className={styles.links}>
            {nav.links.map((link) => (
              <li key={link.href}>
                <a className={styles.link} href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <a className={`btn btn-primary ${styles.cta}`} href={nav.cta.href} onClick={close}>
            {nav.cta.label}
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`${styles.burger} ${open ? styles.burgerOpen : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        ref={panelRef}
        className={styles.panel}
        aria-label="Mobile"
        hidden={!open}
      >
        <ul className="container">
          {nav.links.map((link) => (
            <li key={link.href}>
              <a className={styles.panelLink} href={link.href} onClick={close}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a className={`btn btn-primary ${styles.panelCta}`} href={nav.cta.href} onClick={close}>
              {nav.cta.label}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
