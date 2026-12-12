import { useEffect, useRef, useState } from 'react'
import { isLive, person } from '../../data/content'
import Icon from '../Icon/Icon'
import styles from './DirectLinks.module.css'

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  // Fallback for older browsers or insecure contexts
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  if (!ok) throw new Error('Copy failed')
}

const [user, domain] = person.email.split('@')

export default function DirectLinks() {
  const [copyState, setCopyState] = useState('') // '' | 'copied' | 'failed'
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onCopy = async () => {
    try {
      await copyText(person.email)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopyState(''), 2000)
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.emailCard}>
        <p className={styles.kicker}>Email</p>
        <a className={styles.email} href={`mailto:${person.email}`}>
          {/* Lets long addresses wrap before the @ instead of mid-word */}
          {user}
          <wbr />@{domain}
        </a>
        <div className={styles.emailActions}>
          <a className="btn btn-primary" href={`mailto:${person.email}`}>
            <Icon name="mail" size={18} />
            Send an email
          </a>
          <button type="button" className="btn btn-secondary" onClick={onCopy}>
            <Icon name={copyState === 'copied' ? 'check' : 'copy'} size={18} />
            {copyState === 'copied' ? 'Copied!' : 'Copy email'}
          </button>
        </div>
        <p className="visually-hidden" aria-live="polite">
          {copyState === 'copied' && 'Email address copied to clipboard.'}
          {copyState === 'failed' && 'Could not copy. Select the email address above instead.'}
        </p>
      </div>

      <ul className={styles.list}>
        {isLive(person.github) && (
          <li>
            <a className={styles.row} href={person.github} target="_blank" rel="noopener noreferrer">
              <Icon name="github" />
              <span>GitHub</span>
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        )}
        {isLive(person.linkedin) && (
          <li>
            <a className={styles.row} href={person.linkedin} target="_blank" rel="noopener noreferrer">
              <Icon name="linkedin" />
              <span>LinkedIn</span>
              <span className={styles.arrow} aria-hidden="true">
                ↗
              </span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        )}
        {isLive(person.cv) && (
          <li>
            <a className={styles.row} href={person.cv} download>
              <Icon name="download" />
              <span>Download CV</span>
              <span className={styles.arrow} aria-hidden="true">
                ↓
              </span>
            </a>
          </li>
        )}
      </ul>

      <p className={styles.location}>
        <Icon name="pin" size={18} />
        {person.location}
      </p>
    </div>
  )
}
