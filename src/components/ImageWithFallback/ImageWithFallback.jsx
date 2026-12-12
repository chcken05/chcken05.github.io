import { useEffect, useRef, useState } from 'react'
import styles from './ImageWithFallback.module.css'

/**
 * Shows the image, or a neat placeholder if the file is missing or fails to load.
 * Always pass width/height so the space is reserved and nothing jumps.
 */
export default function ImageWithFallback({
  src,
  alt,
  width,
  height,
  className = '',
  placeholder = 'Screenshot coming soon',
  loading = 'lazy',
}) {
  const [failed, setFailed] = useState(!src)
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

  return (
    <img
      ref={imgRef}
      className={`${styles.image} ${className}`}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
