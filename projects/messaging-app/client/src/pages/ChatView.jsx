import { useEffect, useRef, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { getChat, sendMessage } from '../api.js'
import { formatTime } from '../formatTime.js'
import { usePageTitle } from '../usePageTitle.js'
import Avatar from '../components/Avatar.jsx'

// How often to check for new messages, in milliseconds
const CHAT_POLL_MS = 3000

// Adds messages to the list, skipping any we already have.
// (A message we just sent also comes back in the next check.)
function addNewMessages(messages, incoming) {
  const ids = new Set(messages.map((m) => m.id))
  const fresh = incoming.filter((m) => !ids.has(m.id))
  return fresh.length ? [...messages, ...fresh] : messages
}

function Chat({ user, username, refreshConversations }) {
  const [otherUser, setOtherUser] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')
  const [sendError, setSendError] = useState('')
  const [sending, setSending] = useState(false)
  const listRef = useRef(null)
  usePageTitle(otherUser?.displayName)

  // Load the chat, then check for new messages every few seconds.
  // The timer stops when you leave the chat.
  useEffect(() => {
    let lastId = 0 // the newest message id we've loaded
    let stopped = false

    getChat(username)
      .then((data) => {
        if (stopped) return
        setOtherUser(data.user)
        setMessages(data.messages)
        lastId = data.messages.at(-1)?.id || 0
      })
      .catch((err) => !stopped && setError(err.message))
      .finally(() => !stopped && setLoading(false))

    const timer = setInterval(async () => {
      if (document.hidden) return // don't poll while the tab is in the background
      try {
        const data = await getChat(username, lastId)
        if (stopped || data.messages.length === 0) return
        lastId = data.messages.at(-1).id
        setMessages((current) => addNewMessages(current, data.messages))
      } catch {
        // Keep the chat on screen and try again on the next tick
      }
    }, CHAT_POLL_MS)

    return () => {
      stopped = true
      clearInterval(timer)
    }
  }, [username])

  // Scroll to the newest message whenever one is added
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages.length])

  async function handleSend(event) {
    event.preventDefault()
    if (!draft.trim()) return
    setSending(true)
    setSendError('')
    try {
      const message = await sendMessage(username, draft)
      setMessages((current) => addNewMessages(current, [message]))
      setDraft('')
      refreshConversations()
    } catch (err) {
      setSendError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (loading) return <p className="empty-state muted">Loading chat…</p>
  if (error) {
    return (
      <div className="empty-state">
        <p role="alert">{error}</p>
        <Link to="/">← Back to chats</Link>
      </div>
    )
  }

  return (
    <div className="chat">
      <header className="chat-head">
        <Link to="/" className="chat-back" aria-label="Back to chats">←</Link>
        <Link to={`/users/${otherUser.username}`} className="chat-person">
          <Avatar user={otherUser} size={38} />
          <span>
            <strong>{otherUser.displayName}</strong>
            <span className="muted">@{otherUser.username}</span>
          </span>
        </Link>
      </header>

      <ol className="message-list" ref={listRef} aria-live="polite" aria-label={`Messages with ${otherUser.displayName}`}>
        {messages.length === 0 && (
          <li className="empty-state muted">No messages yet. Say hi to {otherUser.displayName}!</li>
        )}
        {messages.map((message) => {
          const mine = message.senderId === user.id
          return (
            <li key={message.id} className={mine ? 'message mine' : 'message'}>
              <span className="visually-hidden">{mine ? 'You' : otherUser.displayName}: </span>
              <p className="bubble">{message.body}</p>
              <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
            </li>
          )
        })}
      </ol>

      <form className="composer" onSubmit={handleSend}>
        {sendError && <p className="form-errors" role="alert">{sendError}</p>}
        <div className="composer-row">
          <label htmlFor="message-input" className="visually-hidden">Message</label>
          <input
            id="message-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${otherUser.displayName}`}
            maxLength={2000}
            autoComplete="off"
          />
          <button type="submit" disabled={sending || !draft.trim()}>Send</button>
        </div>
      </form>
    </div>
  )
}

// key={username}: opening a different chat starts a fresh <Chat>,
// so the old messages, draft and timer don't carry over.
function ChatView({ user }) {
  const { username } = useParams()
  const { refreshConversations } = useOutletContext()
  return <Chat key={username} user={user} username={username} refreshConversations={refreshConversations} />
}

export default ChatView
