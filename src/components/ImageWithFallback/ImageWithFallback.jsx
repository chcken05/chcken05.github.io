import { useEffect, useRef, useState } from 'react'
import ImagePreview from '../ImagePreview/ImagePreview'
import styles from './ImageWithFallback.module.css'

/**
 * Shows the image, or a neat placeholder if the file is missing or fails to load.
 * Always pass width/height so the space is reserved and nothing jumps.
 * With `previewable`, a loaded image becomes a button that opens a larger preview.
 */
export default function ImageWithFallback({
  src,
  alt,
  width,
  height,
  className = '',
  placeholder = 'Screenshot coming soon',
  loading = 'lazy',
  previewable = false,
  showHint = true,
}) {
  const [failed, setFailed] = useState(!src)
  const [open, setOpen] = useState(false)
  const imgRef = useRef(null)

  // Catch images that already failed before React attached onError.
  useEffect(() => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth === 0) setFailed(true)
  }, [])

  if (failed) {
    return (
      <div className={`${styles.placeholder} ${className}`} role="img" aria-label={alt}>
        <span className={styles.label}>{placeholder}</span>
      </div>
    )
  }

  const image = (
    <img
      ref={imgRef}
      className={`${styles.image} ${className}`}
      src={src}
      alt={previewable ? '' : alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )

  if (!previewable) return image

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setOpen(true)}
        aria-label={`View larger: ${alt}`}
      >
        {image}
        {showHint && (
          <span className={styles.hint} aria-hidden="true">
            View larger
          </span>
        )}
      </button>
      {open && <ImagePreview src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  )
}
