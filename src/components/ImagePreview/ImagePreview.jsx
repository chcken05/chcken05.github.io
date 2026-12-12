import { useEffect, useRef } from 'react'
import styles from './ImagePreview.module.css'

/** A modal that shows one image large. Esc, the close button or a click outside the image closes it. */
export default function ImagePreview({ src, alt, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return undefined
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-label={alt}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <figure className={styles.figure}>
        <img className={styles.image} src={src} alt={alt} />
        <figcaption className={styles.caption}>{alt}</figcaption>
      </figure>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close preview">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </dialog>
  )
}
