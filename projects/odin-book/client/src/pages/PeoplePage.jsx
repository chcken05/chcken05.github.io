import { useEffect, useState } from 'react'
import { getUsers } from '../api'
import UserRow from '../components/UserRow.jsx'
import usePageTitle from '../usePageTitle'

export default function PeoplePage() {
  usePageTitle('People')
  const [q, setQ] = useState('')
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')

  // Search as you type, a moment after you stop
  useEffect(() => {
    let current = true
    const timer = setTimeout(() => {
      getUsers(q).then((list) => current && setUsers(list), (err) => current && setError(err.message))
    }, 250)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [q])

  return (
    <div className="page narrow">
      <h1>People</h1>
      <p className="lede">Follow someone to see their posts in your feed. They'll get a request to accept first.</p>
      <label htmlFor="people-search">Search by name or username</label>
      <input id="people-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      {error && <p className="load-error">{error}</p>}
      {users && users.length === 0 && <p className="muted">Nobody matches "{q}".</p>}
      {users && (
        <ul className="user-list">
          {users.map((u) => (
            <UserRow key={u.id} user={u} status={u.followStatus} />
          ))}
        </ul>
      )}
    </div>
  )
}
