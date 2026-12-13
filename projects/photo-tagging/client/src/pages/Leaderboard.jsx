import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SCENE } from '../App.jsx'
import { getScores } from '../api'
import { formatTime } from '../format'
import Board from '../components/Board.jsx'
import usePageTitle from '../usePageTitle'

export default function Leaderboard() {
  usePageTitle('Fastest times')
  const { state } = useLocation() // after saving a score: { highlight, rank, timeMs }
  const [scores, setScores] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getScores(SCENE).then(setScores, (err) => setError(err.message))
  }, [])

  return (
    <div className="page">
      <h1>Fastest times</h1>
      {state?.rank && (
        <p className="result" role="status">
          {state.rank <= 10
            ? `Your time of ${formatTime(state.timeMs)} is number ${state.rank} on the board.`
            : `Your time of ${formatTime(state.timeMs)} is number ${state.rank}. The board shows the top 10.`}
        </p>
      )}
      {error && <p className="error-text">{error}</p>}
      {scores && <Board scores={scores} highlightId={state?.highlight} caption="The 10 fastest times" />}
      <p>
        <Link to="/play" className="button">
          Play
        </Link>
      </p>
    </div>
  )
}
