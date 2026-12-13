import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SCENE } from '../App.jsx'
import { getScene, getScores } from '../api'
import Board from '../components/Board.jsx'
import Notice from '../components/Notice.jsx'
import usePageTitle from '../usePageTitle'

export default function Home() {
  usePageTitle()
  const [scene, setScene] = useState(null)
  const [scores, setScores] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getScene(SCENE).then(setScene, (err) => setError(err.message))
    getScores(SCENE).then((s) => setScores(s.slice(0, 5)), () => {})
  }, [])

  return (
    <div className="page home">
      <section className="intro">
        <div className="intro-text">
          <h1>Three travellers lost each other in the rush hour crowd.</h1>
          <p>
            Find all three in the station as fast as you can. Click someone, say who it is, and the clock stops when
            the last one is found.
          </p>
          <Link to="/play" className="button button-big">
            Start searching
          </Link>
        </div>
        <img className="intro-peek" src="/scenes/central.svg" alt="" width="2200" height="1300" />
      </section>

      {error && <p className="error-text">{error}</p>}

      <div className="home-columns">
        {scene && (
          <section aria-labelledby="who-title">
            <h2 id="who-title">Who you're looking for</h2>
            <Notice characters={scene.characters} />
          </section>
        )}
        <section aria-labelledby="top-title">
          <h2 id="top-title">Fastest times</h2>
          {scores && <Board scores={scores} caption="The 5 fastest times" />}
          <p>
            <Link to="/leaderboard">See the top 10</Link>
          </p>
        </section>
      </div>
    </div>
  )
}
