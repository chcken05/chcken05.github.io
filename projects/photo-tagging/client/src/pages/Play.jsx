import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { SCENE } from '../App.jsx'
import * as api from '../api'
import { formatTime } from '../format'
import Notice from '../components/Notice.jsx'
import Scene from '../components/Scene.jsx'
import usePageTitle from '../usePageTitle'

// The game in progress is remembered for this tab, so a refresh doesn't restart the clock
const SAVED = 'lost-at-central-game'

function loadSaved() {
  try {
    return JSON.parse(sessionStorage.getItem(SAVED))
  } catch {
    return null
  }
}

export default function Play() {
  usePageTitle('Play')
  const navigate = useNavigate()
  const [scene, setScene] = useState(null)
  const [game, setGame] = useState(null)
  const [startedLocal, setStartedLocal] = useState(null)
  const [now, setNow] = useState(() => Date.now())
  const [pending, setPending] = useState(null) // where the player clicked, while the menu is open
  const [wrongAt, setWrongAt] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [saveError, setSaveError] = useState('')
  const loading = useRef(false)
  const dialogRef = useRef(null)

  const newGame = useCallback(async () => {
    const created = await api.startGame(SCENE)
    const local = Date.now()
    sessionStorage.setItem(SAVED, JSON.stringify({ id: created.id, startedLocal: local }))
    setGame({ id: created.id, found: [], finished: false, timeMs: null, scoreSaved: false })
    setStartedLocal(local)
    setPending(null)
    setWrongAt(null)
    setMessage(null)
  }, [])

  // Load the scene, then pick up the saved game or start a new one
  useEffect(() => {
    if (loading.current) return
    loading.current = true
    ;(async () => {
      try {
        setScene(await api.getScene(SCENE))
        const saved = loadSaved()
        if (saved) {
          try {
            const existing = await api.getGame(saved.id)
            if (!existing.scoreSaved) {
              setGame(existing)
              setStartedLocal(saved.startedLocal)
              return
            }
          } catch {
            // the saved game is gone: start a new one below
          }
        }
        await newGame()
      } catch (err) {
        setError(err.message)
      }
    })()
  }, [newGame])

  // The clock on screen. The real time is measured by the server.
  const running = game && !game.finished
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [running])

  // Show the "you found everyone" box when the game ends
  useEffect(() => {
    const dialog = dialogRef.current
    if (game?.finished && !game.scoreSaved && dialog && !dialog.open) dialog.showModal()
  }, [game])

  async function choose(characterId) {
    const spot = pending
    setBusy(true)
    try {
      const result = await api.sendGuess(game.id, { characterId, x: spot.x, y: spot.y })
      setGame(result.game)
      if (result.correct) {
        setMessage({ kind: 'good', text: `Found ${result.character.name}!` })
        setWrongAt(null)
      } else {
        setMessage({ kind: 'bad', text: `That's not ${result.character.name}. Keep looking.` })
        setWrongAt({ ...spot, key: Date.now() })
      }
      setPending(null)
    } catch (err) {
      setMessage({ kind: 'bad', text: err.message })
      setPending(null)
    } finally {
      setBusy(false)
    }
  }

  async function submitScore(event) {
    event.preventDefault()
    setSaveError('')
    setBusy(true)
    try {
      const score = await api.saveScore(game.id, playerName)
      sessionStorage.removeItem(SAVED)
      dialogRef.current.close()
      navigate('/leaderboard', { state: { highlight: score.id, rank: score.rank, timeMs: score.timeMs } })
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function playAgain() {
    dialogRef.current?.close()
    sessionStorage.removeItem(SAVED)
    try {
      await newGame()
    } catch (err) {
      setError(err.message)
    }
  }

  if (error) {
    return (
      <div className="page narrow">
        <h1>The game didn't load</h1>
        <p className="error-text">{error}</p>
      </div>
    )
  }
  if (!scene || !game) return <p className="page loading">Loading the station…</p>

  const elapsed = game.finished ? game.timeMs : Math.max(0, now - startedLocal)
  const foundIds = game.found.map((f) => f.characterId)

  return (
    <div className="play">
      <div className="hud">
        <div className="clock" role="timer" aria-label="Time">
          {formatTime(elapsed)}
        </div>
        <p className={`status ${message?.kind || ''}`} role="status">
          {message?.text || `${scene.characters.length - foundIds.length} of ${scene.characters.length} still lost`}
        </p>
      </div>

      <aside className="notice" aria-labelledby="notice-title">
        <h1 className="notice-title" id="notice-title">
          Lost travellers
        </h1>
        <p className="notice-help">Click someone in the crowd, then say who it is.</p>
        <Notice characters={scene.characters} foundIds={foundIds} />
        <button type="button" className="button-quiet on-dark" onClick={playAgain}>
          Start over
        </button>
      </aside>

      <Scene
        scene={scene}
        found={game.found}
        pending={game.finished ? null : pending}
        onPick={(spot) => !game.finished && setPending(spot)}
        onChoose={choose}
        onCancel={() => setPending(null)}
        wrongAt={wrongAt}
        busy={busy}
      />

      <dialog ref={dialogRef} className="finish" aria-labelledby="finish-title">
        <h2 id="finish-title">Everyone's found</h2>
        <p className="finish-time">{game.finished && formatTime(game.timeMs)}</p>
        <form onSubmit={submitScore}>
          <label htmlFor="player-name">Your name for the board</label>
          <input
            id="player-name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
            autoComplete="nickname"
            required
          />
          {saveError && <p className="error-text">{saveError}</p>}
          <div className="finish-actions">
            <button type="submit" className="button" disabled={busy}>
              Save my time
            </button>
            <button type="button" className="button-quiet" onClick={playAgain}>
              Play again without saving
            </button>
          </div>
        </form>
        <p className="finish-board">
          <Link to="/leaderboard">See the fastest times</Link>
        </p>
      </dialog>
    </div>
  )
}
