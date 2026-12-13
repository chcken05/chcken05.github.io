import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getConnections } from '../api'
import UserRow from '../components/UserRow.jsx'
import usePageTitle from '../usePageTitle'

// Who follows someone, or who they follow
export default function ConnectionsRoute({ which }) {
  const { username } = useParams()
  return <ConnectionsPage key={`${username}/${which}`} username={username} which={which} />
}

function ConnectionsPage({ username, which }) {
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const title = which === 'followers' ? `Followers of @${username}` : `@${username} follows`
  usePageTitle(title)

  useEffect(() => {
    let current = true
    getConnections(username, which).then((list) => current && setUsers(list), (err) => current && setError(err.message))
    return () => {
      current = false
    }
  }, [username, which])

  return (
    <div className="page narrow">
      <p className="back">
        <Link to={`/u/${username}`}>Back to @{username}</Link>
      </p>
      <h1>{title}</h1>
      {error && <p className="load-error">{error}</p>}
      {users && users.length === 0 && <p className="muted">Nobody yet.</p>}
      {users && (
        <ul className="user-list">
          {users.map((u) => (
            <UserRow key={u.id} user={u} />
          ))}
        </ul>
      )}
    </div>
  )
}
