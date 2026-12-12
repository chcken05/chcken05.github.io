import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { searchUsers } from '../api.js'
import { usePageTitle } from '../usePageTitle.js'
import Avatar from '../components/Avatar.jsx'

// Find someone by name or username and open a chat with them
function NewChatPage() {
  usePageTitle('New chat')
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search 300ms after the user stops typing, instead of on every key press
  useEffect(() => {
    let stopped = false
    const timer = setTimeout(() => {
      searchUsers(search)
        .then((data) => !stopped && setUsers(data))
        .catch((err) => !stopped && setError(err.message))
        .finally(() => !stopped && setLoading(false))
    }, 300)
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [search])

  return (
    <div className="page">
      <Link to="/" className="back-link">← Chats</Link>
      <h1>New chat</h1>
      <label className="search">
        <span className="visually-hidden">Search people</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or username"
          autoFocus
        />
      </label>

      {error && <p className="form-errors" role="alert">{error}</p>}
      {!loading && !error && users.length === 0 && <p className="muted">Nobody found for “{search}”.</p>}

      <ul className="people-list">
        {users.map((person) => (
          <li key={person.id}>
            <Link to={`/chats/${person.username}`} className="person">
              <Avatar user={person} size={44} />
              <span>
                <strong>{person.displayName}</strong>
                <span className="muted">@{person.username}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default NewChatPage
