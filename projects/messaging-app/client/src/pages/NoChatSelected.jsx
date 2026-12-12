import { usePageTitle } from '../usePageTitle.js'

// Shown on the right when no chat is open (desktop only)
function NoChatSelected() {
  usePageTitle('Chats')
  return (
    <div className="empty-state">
      <h2>Pick a chat</h2>
      <p className="muted">Choose someone on the left, or start a new chat.</p>
    </div>
  )
}

export default NoChatSelected
