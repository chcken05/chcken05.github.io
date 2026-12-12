import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useParams } from 'react-router-dom'
import { getConversations } from '../api.js'
import { formatTime } from '../formatTime.js'
import Avatar from '../components/Avatar.jsx'

// How often to check for new chats, in milliseconds
const INBOX_POLL_MS = 5000

// Left: the list of chats. Right: the open chat (or a "pick a chat" message).
// On phones only one side shows at a time (see .chats-layout in index.css).
function ChatsLayout({ user }) {
  const { username } = useParams() // set when a chat is open
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Load the list now, then again every few seconds so new chats show up
  useEffect(() => {
    function loadConversations() {
      if (document.hidden) return // don't poll while the tab is in the background
      getConversations()
        .then((data) => {
          setConversations(data)
          setError('')
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }
    loadConversations()
    const timer = setInterval(loadConversations, INBOX_POLL_MS)
    return () => clearInterval(timer)
  }, [])

  // The open chat calls this after sending, so its preview updates right away
  function refreshConversations() {
    getConversations().then(setConversations).catch(() => {})
  }

  return (
    <div className={username ? 'chats-layout chat-open' : 'chats-layout'}>
      <aside className="inbox" aria-label="Your chats">
        <div className="inbox-head">
          <h1>Chats</h1>
          <Link to="/new" className="button button-small">+ New chat</Link>
        </div>

        {loading && <p className="inbox-status">Loading chats…</p>}
        {error && <p className="inbox-status error" role="alert">{error}</p>}
        {!loading && !error && conversations.length === 0 && (
          <p className="inbox-status">No chats yet. Start one with <strong>+ New chat</strong>.</p>
        )}

        <ul className="inbox-list">
          {conversations.map(({ user: otherUser, lastMessage }) => (
            <li key={otherUser.id}>
              <NavLink to={`/chats/${otherUser.username}`} className="inbox-item">
                <Avatar user={otherUser} size={44} />
                <span className="inbox-text">
                  <span className="inbox-top">
                    <strong>{otherUser.displayName}</strong>
                    <time dateTime={lastMessage.createdAt}>{formatTime(lastMessage.createdAt)}</time>
                  </span>
                  <span className="inbox-preview">
                    {lastMessage.senderId === user.id && 'You: '}
                    {lastMessage.body}
                  </span>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      </aside>

      <section className="chat-panel">
        <Outlet context={{ refreshConversations }} />
      </section>
    </div>
  )
}

export default ChatsLayout
