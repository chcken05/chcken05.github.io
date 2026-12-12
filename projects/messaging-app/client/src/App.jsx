import { useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { clearLogin, getSavedUser } from './api.js'
import Avatar from './components/Avatar.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import ChatsPage from './pages/ChatsPage.jsx'

function App() {
  // The logged-in user, or null. Read from localStorage so a refresh keeps you logged in.
  const [user, setUser] = useState(getSavedUser)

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
            <NavLink to="/" end>Chats</NavLink>
            <button type="button" className="button-ghost" onClick={handleLogout}>Log out</button>
            <Avatar user={user} size={34} />
          </nav>
        )}
      </header>

      <main className="main">
        <Routes>
          <Route path="/login" element={loggedOutOnly(<LoginPage onLogin={setUser} />)} />
          <Route path="/signup" element={loggedOutOnly(<SignupPage onLogin={setUser} />)} />
          <Route path="/" element={requireLogin(<ChatsPage user={user} />)} />
          <Route path="*" element={<p className="empty-state">Page not found. <Link to="/">Go to your chats</Link></p>} />
        </Routes>
      </main>
    </div>
  )
}

export default App
