import { useState } from 'react'
import { follow, unfollow } from '../api'

const LABELS = { none: 'Follow', requested: 'Requested', following: 'Following' }

// Follow → Requested (until they accept) → Following. Clicking Requested or
// Following takes it back. Hovering Following shows "Unfollow".
export default function FollowButton({ user, status, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (status === 'self') return null

  async function toggle() {
    setBusy(true)
    setError('')
    try {
      const result = status === 'none' ? await follow(user.username) : await unfollow(user.username)
      onChange(result.followStatus)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const label = LABELS[status]
  const hint = status === 'following' ? `Unfollow ${user.displayName}` : status === 'requested' ? `Cancel your request to follow ${user.displayName}` : `Follow ${user.displayName}`
  return (
    <span className="follow">
      <button
        type="button"
        className={status === 'none' ? 'button' : 'button-outline follow-on'}
        onClick={toggle}
        disabled={busy}
        aria-label={hint}
        data-status={status}
      >
        <span className="follow-label">{label}</span>
      </button>
      {error && <span className="small-error">{error}</span>}
    </span>
  )
}
