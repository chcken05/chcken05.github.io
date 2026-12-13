import { useEffect, useRef } from 'react'

// The picture to search. Clicking it puts a ring where you clicked and opens a
// "Who is this?" menu with the travellers you haven't found yet.
export default function Scene({ scene, found, pending, onPick, onChoose, onCancel, wrongAt, busy }) {
  const menuRef = useRef(null)
  const left = scene.characters.filter((c) => !found.some((f) => f.characterId === c.id))

  // Move keyboard focus into the menu when it opens
  useEffect(() => {
    if (pending) menuRef.current?.querySelector('button')?.focus()
  }, [pending])

  function handleClick(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
    onPick({ x, y, menu: menuPosition(event.clientX - rect.left, event.clientY - rect.top, event.currentTarget) })
  }

  // Put the menu beside the click, but inside the part of the picture you can see
  function menuPosition(px, py, image) {
    const frame = image.closest('.scene-frame')
    const width = 210
    const height = 70 + 48 * left.length
    const viewLeft = frame.scrollLeft + 8
    const viewRight = frame.scrollLeft + frame.clientWidth - 8
    const viewTop = frame.scrollTop + 8
    const viewBottom = frame.scrollTop + frame.clientHeight - 8
    const clampLeft = (n) => Math.max(viewLeft, Math.min(n, viewRight - width))
    const clampTop = (n) => Math.max(viewTop, Math.min(n, viewBottom - height))
    // beside the click, on the right or the left
    if (px + 36 + width <= viewRight) return { left: px + 36, top: clampTop(py - 24) }
    if (px - 36 - width >= viewLeft) return { left: px - 36 - width, top: clampTop(py - 24) }
    // a narrow screen: below the click, or above it
    const below = py + 36
    const top = below + height <= viewBottom ? below : py - 36 - height
    return { left: clampLeft(px - width / 2), top: clampTop(top) }
  }

  const nameOf = (id) => scene.characters.find((c) => c.id === id)?.name

  return (
    <div className="scene-frame">
      <div className="scene-inner" style={{ aspectRatio: `${scene.width} / ${scene.height}` }}>
        <img
          className="scene-image"
          src={scene.imagePath}
          alt="A crowded train station hall: a train at the platform, ticket gates, a departures board, an info booth, a coffee cart and hundreds of travellers."
          width={scene.width}
          height={scene.height}
          draggable="false"
          onClick={handleClick}
        />

        {found.map((f) => (
          <div key={f.characterId} className="marker" style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}>
            <span className="marker-tag">{nameOf(f.characterId)}</span>
          </div>
        ))}

        {wrongAt && (
          <div key={wrongAt.key} className="miss" style={{ left: `${wrongAt.x * 100}%`, top: `${wrongAt.y * 100}%` }} aria-hidden="true" />
        )}

        {pending && (
          <>
            <div className="target" style={{ left: `${pending.x * 100}%`, top: `${pending.y * 100}%` }} aria-hidden="true" />
            <div
              ref={menuRef}
              className="pick-menu"
              style={{ left: pending.menu.left, top: pending.menu.top }}
              role="dialog"
              aria-label="Who is this?"
              onKeyDown={(e) => e.key === 'Escape' && onCancel()}
            >
              <p className="pick-title">Who is this?</p>
              <ul>
                {left.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => onChoose(c.id)} disabled={busy}>
                      <img src={c.portraitPath} alt="" width="28" height="35" />
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className="pick-cancel" onClick={onCancel}>
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
