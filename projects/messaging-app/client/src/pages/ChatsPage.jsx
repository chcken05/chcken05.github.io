import { usePageTitle } from '../usePageTitle.js'

function ChatsPage({ user }) {
  usePageTitle('Chats')
  return (
    <div className="empty-state">
      <h1>Hi, {user.displayName}!</h1>
      <p className="muted">Your chats will show up here.</p>
    </div>
  )
}

export default ChatsPage
