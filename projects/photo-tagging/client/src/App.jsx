import { NavLink, Route, Routes, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Play from './pages/Play.jsx'
import Leaderboard from './pages/Leaderboard.jsx'
import NotFound from './pages/NotFound.jsx'

// The only scene for now. The API can hold more.
export const SCENE = 'central'

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="signbar">
        <Link to="/" className="brand">
          <span className="roundel" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26">
              <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="3.4" />
              <path d="M19 19 L25 25" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>
          Lost at Central
        </Link>
        <nav aria-label="Main">
          <NavLink to="/play">Play</NavLink>
          <NavLink to="/leaderboard">Fastest times</NavLink>
        </nav>
      </header>
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Play />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}
