import { useEffect, useState } from 'react'
import { acceptRequest, declineRequest, getRequests } from '../api'
import UserRow from '../components/UserRow.jsx'
import usePageTitle from '../usePageTitle'

export default function RequestsPage({ onChange }) {
  usePageTitle('Follow requests')
  const [requests, setRequests] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getRequests().then(setRequests, (err) => setError(err.message))
  }, [])

  async function answer(user, accept) {
    setError('')
    try {
      await (accept ? acceptRequest(user.username) : declineRequest(user.username))
      const left = requests.filter((r) => r.user.id !== user.id)
      setRequests(left)
      onChange(left.length)
      setMessage(accept ? `${user.displayName} now follows you.` : `Declined ${user.displayName}'s request.`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page narrow">
      <h1>Follow requests</h1>
      <p className="lede">People who asked to follow you. Accept, and your posts show up in their feed.</p>
      <p className="notice" role="status">
        {message}
      </p>
      {error && <p className="load-error">{error}</p>}
      {requests && requests.length === 0 && <p className="muted">No requests waiting.</p>}
      {requests && (
        <ul className="user-list">
          {requests.map(({ user }) => (
            <UserRow key={user.id} user={user}>
              <button type="button" className="button" onClick={() => answer(user, true)}>
                Accept<span className="visually-hidden"> {user.displayName}</span>
              </button>
              <button type="button" className="button-outline" onClick={() => answer(user, false)}>
                Decline<span className="visually-hidden"> {user.displayName}</span>
              </button>
            </UserRow>
          ))}
        </ul>
      )}
    </div>
  )
}
