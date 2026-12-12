import { useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { clearLogin, getSavedUser } from './api.js'
import LoginPage from './pages/LoginPage.jsx'
import PostsPage from './pages/PostsPage.jsx'
import NewPostPage from './pages/NewPostPage.jsx'
import EditPostPage from './pages/EditPostPage.jsx'

function App() {
  // The logged-in author, or null. Read from localStorage so a refresh keeps you logged in.
  const [user, setUser] = useState(getSavedUser)

  function handleLogout() {
    clearLogin()
    setUser(null)
  }

  // Pages that need a login send you to /login first
  function requireLogin(page) {
    return user ? page : <Navigate to="/login" replace />
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="logo">Blog Dashboard</Link>
          {user && (
            <div className="header-user">
              <span className="muted">Logged in as {user.username}</span>
              <button type="button" className="button-secondary" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage onLogin={setUser} />}
          />
          <Route path="/" element={requireLogin(<PostsPage />)} />
          <Route path="/posts/new" element={requireLogin(<NewPostPage />)} />
          <Route path="/posts/:postId/edit" element={requireLogin(<EditPostPage />)} />
          <Route path="*" element={<p className="status">Page not found. <Link to="/">Go to your posts</Link></p>} />
        </Routes>
      </main>
    </>
  )
}

export default App
