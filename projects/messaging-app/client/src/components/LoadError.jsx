import { Link } from 'react-router-dom'

// Shown when a page couldn't load. "Try again" only makes sense when the
// problem might go away (like the server being down), not for "User not found".
function LoadError({ message, canRetry }) {
  return (
    <div className="empty-state">
      <p role="alert">{message}</p>
      {canRetry && (
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
      )}
      <p><Link to="/">← Back to chats</Link></p>
    </div>
  )
}

export default LoadError
