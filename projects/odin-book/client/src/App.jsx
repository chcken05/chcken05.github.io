import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { clearLogin, getRequests, getSavedUser } from './api.js'
import Avatar from './components/Avatar.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import FeedPage from './pages/FeedPage.jsx'
import PostPage from './pages/PostPage.jsx'
import PeoplePage from './pages/PeoplePage.jsx'
import RequestsPage from './pages/RequestsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ConnectionsPage from './pages/ConnectionsPage.jsx'
import EditProfilePage from './pages/EditProfilePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  // The logged-in user, or null. Read from localStorage so a refresh keeps you logged in.
  const [user, setUser] = useState(getSavedUser)
  const [requestCount, setRequestCount] = useState(0)
  // Where to go right after logging in or signing up
  const [afterLogin, setAfterLogin] = useState('/')
  const { pathname } = useLocation()

  // How many follow requests are waiting, for the number next to "Requests"
  useEffect(() => {
    if (!user) return
    let current = true
    getRequests().then((list) => current && setRequestCount(list.length), () => {})
    return () => {
      current = false
    }
  }, [user, pathname])

  function logIn(loggedInUser, goTo = '/') {
    setAfterLogin(goTo)
    setUser(loggedInUser)
  }

  function logOut() {
    clearLogin()
    setUser(null)
  }

  const requireLogin = (page) => (user ? page : <Navigate to="/login" replace />)
  const loggedOutOnly = (page) => (user ? <Navigate to={afterLogin} replace /> : page)

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <Link to="/" className="wordmark">
          Stapled
        </Link>
        {user && (
          <nav className="nav" aria-label="Main">
            <NavLink to="/" end>
              Feed
            </NavLink>
            <NavLink to="/people">People</NavLink>
            <NavLink to="/requests">
              Requests
              {requestCount > 0 && (
                <span className="badge">
                  {requestCount}
                  <span className="visually-hidden"> waiting</span>
                </span>
              )}
            </NavLink>
            <NavLink to={`/u/${user.username}`} className="nav-me" aria-label="Your profile">
              <Avatar user={user} size={34} />
            </NavLink>
            <button type="button" className="button-text nav-logout" onClick={logOut}>
              Log out
            </button>
          </nav>
        )}
      </header>

      <main id="main">
        <Routes>
          <Route path="/login" element={loggedOutOnly(<LoginPage onLogin={logIn} />)} />
          <Route path="/signup" element={loggedOutOnly(<SignupPage onLogin={logIn} />)} />
          <Route path="/" element={requireLogin(<FeedPage me={user} />)} />
          <Route path="/posts/:id" element={requireLogin(<PostPage me={user} />)} />
          <Route path="/people" element={requireLogin(<PeoplePage />)} />
          <Route path="/requests" element={requireLogin(<RequestsPage onChange={setRequestCount} />)} />
          <Route path="/u/:username" element={requireLogin(<ProfilePage me={user} />)} />
          <Route path="/u/:username/followers" element={requireLogin(<ConnectionsPage which="followers" />)} />
          <Route path="/u/:username/following" element={requireLogin(<ConnectionsPage which="following" />)} />
          <Route path="/settings" element={requireLogin(<EditProfilePage me={user} onSaved={setUser} />)} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}
