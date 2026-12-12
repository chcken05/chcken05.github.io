import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { clearLogin, getSavedUser } from './api.js'
import Avatar from './components/Avatar.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ChatsLayout from './pages/ChatsLayout.jsx'
import NoChatSelected from './pages/NoChatSelected.jsx'
import ChatView from './pages/ChatView.jsx'
import NewChatPage from './pages/NewChatPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import EditProfilePage from './pages/EditProfilePage.jsx'

function App() {
  // The logged-in user, or null. Read from localStorage so a refresh keeps you logged in.
  const [user, setUser] = useState(getSavedUser)
  const { pathname } = useLocation()
  // "Chats" is the current page on the inbox and inside any chat
  const onChats = pathname === '/' || pathname.startsWith('/chats/')

  function handleLogout() {
    clearLogin()
    setUser(null)
  }

  // Pages that need a login send you to /login first
  function requireLogin(page) {
    return user ? page : <Navigate to="/login" replace />
  }

  // Login and sign-up pages send you to your chats if you're already logged in
  function loggedOutOnly(page) {
    return user ? <Navigate to="/" replace /> : page
  }

  return (
    <div className="app">
      <header className="site-header">
        <Link to="/" className="logo">Chatterbox</Link>
        {user && (
          <nav className="nav" aria-label="Main">
            <Link to="/" className={onChats ? 'active' : ''} aria-current={onChats ? 'page' : undefined}>Chats</Link>
            <NavLink to="/new" className="nav-new-chat">New chat</NavLink>
            <button type="button" className="button-ghost" onClick={handleLogout}>Log out</button>
            <Link to={`/users/${user.username}`} className="nav-avatar" aria-label="Your profile">
              <Avatar user={user} size={34} />
            </Link>
          </nav>
        )}
      </header>

      <main className="main">
        <Routes>
          <Route path="/login" element={loggedOutOnly(<LoginPage onLogin={setUser} />)} />
          <Route path="/signup" element={loggedOutOnly(<SignupPage onLogin={setUser} />)} />
          <Route path="/" element={requireLogin(<ChatsLayout user={user} />)}>
            <Route index element={<NoChatSelected />} />
            <Route path="chats/:username" element={<ChatView user={user} />} />
          </Route>
          <Route path="/new" element={requireLogin(<NewChatPage />)} />
          <Route path="/users/:username" element={requireLogin(<ProfilePage user={user} />)} />
          <Route path="/settings/profile" element={requireLogin(<EditProfilePage user={user} onUserUpdated={setUser} />)} />
          <Route path="*" element={<p className="empty-state">Page not found. <Link to="/">Go to your chats</Link></p>} />
        </Routes>
      </main>
    </div>
  )
}

export default App
